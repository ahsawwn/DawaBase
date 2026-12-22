import request from 'supertest';
import sharp from 'sharp';
import { createIsolatedApp, IsolatedApp } from './isolated-app';
import { PRESCRIPTION_DISCLAIMER } from '../src/prescriptions/prescription.constants';

jest.setTimeout(60_000);

// ADR-0007: community prescription reading.
describe('prescription reading (e2e)', () => {
  let ctx: IsolatedApp;
  let jpeg: Buffer;
  let medicineIds: number[];

  // Device ids differ in their first 8 characters, so verifiedBy tells them apart.
  const UPLOADER = 'uploader-0000-device';
  const READER_A = 'readera-0000-device';
  const READER_B = 'readerb-0000-device';
  const READER_C = 'readerc-0000-device';
  const ADMIN = 'e2e-admin-token';

  const http = () => request(ctx.app.getHttpServer());

  const upload = (deviceId: string | null, file: Buffer = jpeg, contentType = 'image/jpeg') => {
    const req = http().post('/v1/prescriptions');
    if (deviceId) req.set('X-Device-Id', deviceId);
    return req.attach('image', file, { filename: 'rx.jpg', contentType }).field('city', 'Karachi');
  };
  const uploadOk = async (deviceId = UPLOADER): Promise<number> =>
    (await upload(deviceId).expect(201)).body.id;

  const addReading = (id: number, deviceId: string, body: object) =>
    http().post(`/v1/prescriptions/${id}/transcriptions`).set('X-Device-Id', deviceId).send(body);
  const vote = (tid: number, deviceId: string, value: number) =>
    http().post(`/v1/transcriptions/${tid}/vote`).set('X-Device-Id', deviceId).send({ vote: value });
  const verify = (tid: number, deviceId: string) =>
    http().post(`/v1/transcriptions/${tid}/verify`).set('X-Device-Id', deviceId);
  const moderate = (id: number, action: string, token = ADMIN) =>
    http().post(`/v1/prescriptions/${id}/moderate`).set('X-Admin-Token', token).send({ action });

  /** Never a device id in a response: only isMine, and verifiedBy's 8-char prefix. */
  const expectNoDeviceIds = (body: unknown) => {
    const text = JSON.stringify(body);
    expect(text).not.toContain('"deviceId"');
    for (const id of [UPLOADER, READER_A, READER_B, READER_C]) expect(text).not.toContain(id);
  };

  beforeAll(async () => {
    ctx = await createIsolatedApp();
    ctx.seedSources();
    await ctx.importCsv('rx-medicines.csv', [
      'name,generic,manufacturer,category,dosageForm,strength,sourceCode',
      'Rx Panadol,Paracetamol,Rx Maker,Analgesic,TABLET,500 mg,drap',
      'Rx Calpol,Paracetamol,Rx Maker,Analgesic,SYRUP,120 mg/5 ml,drap',
    ]);
    medicineIds = (await ctx.prisma.medicine.findMany({ orderBy: { id: 'asc' } })).map((m) => m.id);

    // 2400x1800, EXIF orientation 6 (shown rotated 90°), with GPS and camera tags.
    jpeg = await sharp({
      create: { width: 2400, height: 1800, channels: 3, background: { r: 250, g: 250, b: 240 } },
    })
      .jpeg()
      .withExif({
        IFD0: { Make: 'TestCam' },
        IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '24/1 51/1 0/1' },
      })
      .withMetadata({ orientation: 6 })
      .toBuffer();
  });
  afterAll(() => ctx?.close());

  describe('upload and image', () => {
    it('stores an upright JPEG of at most 1600 px with no metadata, and serves it', async () => {
      const res = await upload(UPLOADER).expect(201);
      expect(res.body).toEqual({
        id: expect.any(Number),
        status: 'PENDING',
        disclaimer: PRESCRIPTION_DISCLAIMER,
        createdAt: expect.any(String),
      });

      const img = await http()
        .get(`/v1/prescriptions/${res.body.id}/image`)
        .buffer(true)
        .parse((r, cb) => {
          const chunks: Buffer[] = [];
          r.on('data', (c: Buffer) => chunks.push(c));
          r.on('end', () => cb(null, Buffer.concat(chunks)));
        })
        .expect(200)
        .expect('Content-Type', 'image/jpeg')
        .expect('Cache-Control', 'public, max-age=86400');
      const meta = await sharp(img.body as Buffer).metadata();
      expect(meta).toMatchObject({ format: 'jpeg', width: 1200, height: 1600 });
      expect(meta.exif).toBeUndefined();
      expect(meta.orientation).toBeUndefined();
    });

    it('converts PNG to JPEG', async () => {
      const png = await sharp({
        create: { width: 300, height: 200, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
      })
        .png()
        .toBuffer();
      const { body } = await upload(UPLOADER, png, 'image/png').expect(201);
      await http().get(`/v1/prescriptions/${body.id}/image`).expect(200).expect('Content-Type', 'image/jpeg');
    });

    it('rejects a missing X-Device-Id with 400', async () => {
      const { body } = await upload(null).expect(400);
      expect(body.error.message).toBe('X-Device-Id header is required');
    });

    it('rejects a text/plain file with 400', async () => {
      await upload(UPLOADER, Buffer.from('not an image'), 'text/plain').expect(400);
    });

    it('rejects non-image bytes that claim to be JPEG with 400', async () => {
      const { body } = await upload(UPLOADER, Buffer.from('not an image'), 'image/jpeg').expect(400);
      expect(body.error.message).toBe('Image could not be read as a JPEG or PNG');
    });

    it('rejects a file over 5 MB with 400', async () => {
      const { body } = await upload(UPLOADER, Buffer.alloc(5 * 1024 * 1024 + 1, 1)).expect(400);
      expect(body.error.message).toBe('Image must be 5 MB or smaller');
    });

    it('rejects a request with no file with 400', async () => {
      await http().post('/v1/prescriptions').set('X-Device-Id', UPLOADER).field('city', 'Karachi').expect(400);
    });
  });

  describe('feed and detail', () => {
    it('lists newest first with pagination and total', async () => {
      const a = await uploadOk();
      const b = await uploadOk();
      const { body } = await http().get('/v1/prescriptions?limit=1').expect(200);
      expect(body).toMatchObject({ limit: 1, offset: 0, hasMore: true, disclaimer: PRESCRIPTION_DISCLAIMER });
      expect(body.total).toBeGreaterThanOrEqual(2);
      expect(body.items).toHaveLength(1);
      expect(body.items[0]).toMatchObject({ id: b, status: 'PENDING', city: 'Karachi', transcriptionCount: 0, hasVerifiedReading: false });
      expect(body.items[0]).not.toHaveProperty('bytes');

      const page2 = (await http().get('/v1/prescriptions?limit=1&offset=1').expect(200)).body;
      expect(page2.items[0].id).toBe(a);
      expectNoDeviceIds(body);
    });

    it('returns 404 for an unknown id', async () => {
      await http().get('/v1/prescriptions/999999').expect(404);
    });

    it('includes the disclaimer and isMine in the detail', async () => {
      const id = await uploadOk();
      const anon = (await http().get(`/v1/prescriptions/${id}`).expect(200)).body;
      expect(anon.disclaimer).toBe(PRESCRIPTION_DISCLAIMER);
      expect(anon.isMine).toBe(false);
      const mine = (await http().get(`/v1/prescriptions/${id}`).set('X-Device-Id', UPLOADER).expect(200)).body;
      expect(mine.isMine).toBe(true);
      expectNoDeviceIds(mine);
    });
  });

  describe('readings, votes and verification', () => {
    let id: number;
    beforeAll(async () => {
      id = await uploadOk();
    });

    it('creates a reading with its medicines linked', async () => {
      const { body } = await addReading(id, READER_A, { text: 'Tab Rx Panadol 1+0+1', confidence: 'HIGH', medicineIds })
        .expect(201);
      expect(body).toMatchObject({ text: 'Tab Rx Panadol 1+0+1', confidence: 'HIGH', voteCount: 0, isMine: true, verifiedBy: null });
      expect(body.medicines.map((m: any) => m.id)).toEqual(medicineIds);
      expect(body.medicines[0]).toEqual({ id: medicineIds[0], name: 'Rx Panadol', strength: '500 mg', dosageForm: 'TABLET', verified: false });
      const links = await ctx.prisma.prescriptionMedicine.findMany({ where: { transcriptionId: body.id } });
      expect(links.map((l) => l.medicineId).sort()).toEqual([...medicineIds].sort());
    });

    it('defaults confidence to MEDIUM', async () => {
      const { body } = await addReading(id, READER_B, { text: 'Panadol twice a day' }).expect(201);
      expect(body.confidence).toBe('MEDIUM');
    });

    it('rejects an unknown medicine id with 400 and creates nothing', async () => {
      const before = await ctx.prisma.prescriptionTranscription.count();
      const { body } = await addReading(id, READER_A, { text: 'x', medicineIds: [medicineIds[0], 999999] }).expect(400);
      expect(body.error.message).toBe('Unknown medicine id: 999999');
      expect(await ctx.prisma.prescriptionTranscription.count()).toBe(before);
    });

    it('rejects empty text and a missing device', async () => {
      await addReading(id, READER_A, { text: '   ' }).expect(400);
      await http().post(`/v1/prescriptions/${id}/transcriptions`).send({ text: 'x' }).expect(400);
    });

    it('keeps one vote per device and sums them', async () => {
      const { body: t } = await addReading(id, READER_A, { text: 'vote target' }).expect(201);
      expect((await vote(t.id, READER_B, 1).expect(200)).body).toEqual({ transcriptionId: t.id, voteCount: 1, myVote: 1 });
      expect((await vote(t.id, READER_B, 1).expect(200)).body.voteCount).toBe(1);
      expect((await vote(t.id, READER_B, -1).expect(200)).body.voteCount).toBe(-1);
      expect((await vote(t.id, READER_C, 1).expect(200)).body.voteCount).toBe(0);
      expect((await vote(t.id, UPLOADER, 1).expect(200)).body.voteCount).toBe(1);
      await vote(t.id, READER_B, 2).expect(400);
    });

    it("refuses a vote on the device's own reading with 403", async () => {
      const { body: t } = await addReading(id, READER_A, { text: 'my own' }).expect(201);
      await vote(t.id, READER_A, 1).expect(403);
    });

    it('lists readings by votes or by date, with this device vote', async () => {
      const fresh = await uploadOk();
      const low = (await addReading(fresh, READER_A, { text: 'low' }).expect(201)).body;
      const high = (await addReading(fresh, READER_A, { text: 'high' }).expect(201)).body;
      const top = (await addReading(fresh, READER_A, { text: 'top' }).expect(201)).body;
      await vote(top.id, READER_B, 1);
      await vote(top.id, READER_C, 1);
      await vote(high.id, READER_B, 1);
      await vote(low.id, READER_B, -1);

      const byTop = (await http().get(`/v1/prescriptions/${fresh}/transcriptions`).set('X-Device-Id', READER_B).expect(200)).body;
      expect(byTop.items.map((t: any) => t.text)).toEqual(['top', 'high', 'low']);
      expect(byTop.items.map((t: any) => t.myVote)).toEqual([1, 1, -1]);
      expect(byTop.items.every((t: any) => t.hasMyVote)).toBe(true);
      expect(byTop.disclaimer).toBe(PRESCRIPTION_DISCLAIMER);

      const byNew = (await http().get(`/v1/prescriptions/${fresh}/transcriptions?sort=new`).expect(200)).body;
      expect(byNew.items.map((t: any) => t.text)).toEqual(['top', 'high', 'low']);
      expect(byNew.items.every((t: any) => !t.hasMyVote && t.myVote === null)).toBe(true);

      await vote(low.id, READER_C, 1);
      await vote(low.id, UPLOADER, 1);
      await vote(low.id, READER_B, 1);

      // The detail's top 5 follow the new votes: low is now first.
      const detail = (await http().get(`/v1/prescriptions/${fresh}`).expect(200)).body;
      expect(detail.transcriptions.map((t: any) => [t.text, t.voteCount])).toEqual([
        ['low', 3],
        ['top', 2],
        ['high', 1],
      ]);
      expectNoDeviceIds(byTop);
    });

    it('verifies by a human, swaps the verified reading, and blocks self-verify', async () => {
      const fresh = await uploadOk();
      const first = (await addReading(fresh, READER_A, { text: 'first' }).expect(201)).body;
      const second = (await addReading(fresh, READER_B, { text: 'second' }).expect(201)).body;

      // Nothing is verified until a person says so.
      expect((await http().get(`/v1/prescriptions/${fresh}`).expect(200)).body).toMatchObject({
        status: 'PENDING',
        verifiedTranscription: null,
      });

      await verify(first.id, READER_A).expect(403);

      const res = (await verify(first.id, READER_C).expect(200)).body;
      expect(res.prescription).toMatchObject({ id: fresh, status: 'VERIFIED', hasVerifiedReading: true });
      expect(res.transcription).toMatchObject({ id: first.id, verifiedBy: READER_C.slice(0, 8) });
      expect(res.disclaimer).toBe(PRESCRIPTION_DISCLAIMER);

      const detail = (await http().get(`/v1/prescriptions/${fresh}`).expect(200)).body;
      expect(detail.status).toBe('VERIFIED');
      expect(detail.verifiedTranscription).toMatchObject({ id: first.id, text: 'first' });

      await verify(second.id, READER_A).expect(200);
      const swapped = await ctx.prisma.prescription.findUniqueOrThrow({ where: { id: fresh } });
      expect(swapped).toMatchObject({ status: 'VERIFIED', verifiedTranscriptionId: second.id });
      const old = await ctx.prisma.prescriptionTranscription.findUniqueOrThrow({ where: { id: first.id } });
      expect(old.verifiedBy).toBeNull();
      expect(old.verifiedAt).toBeNull();
      expectNoDeviceIds(res);
    });

    it('returns 404 for unknown readings', async () => {
      await vote(999999, READER_A, 1).expect(404);
      await verify(999999, READER_A).expect(404);
      await addReading(999999, READER_A, { text: 'x' }).expect(404);
    });
  });

  describe('comments and reports', () => {
    it('creates and lists comments oldest first, and counts them', async () => {
      const id = await uploadOk();
      const c = (path: string, deviceId: string, text: string) =>
        http().post(path).set('X-Device-Id', deviceId).send({ text });
      const path = `/v1/prescriptions/${id}/comments`;
      expect((await c(path, READER_A, 'first comment').expect(201)).body).toMatchObject({ text: 'first comment', isMine: true });
      await c(path, READER_B, 'second comment').expect(201);
      await c(path, READER_B, '').expect(400);

      const list = (await http().get(path).set('X-Device-Id', READER_A).expect(200)).body;
      expect(list).toMatchObject({ total: 2, limit: 20, offset: 0, hasMore: false, disclaimer: PRESCRIPTION_DISCLAIMER });
      expect(list.items.map((x: any) => [x.text, x.isMine])).toEqual([
        ['first comment', true],
        ['second comment', false],
      ]);
      expect((await http().get(`/v1/prescriptions/${id}`).expect(200)).body.commentsCount).toBe(2);
      expectNoDeviceIds(list);
    });

    it('creates a report', async () => {
      const id = await uploadOk();
      const report = (reason: string) =>
        http().post(`/v1/prescriptions/${id}/report`).set('X-Device-Id', READER_A).send({ reason });
      expect((await report('Patient name is visible').expect(201)).body).toEqual({ ok: true });
      await report('bad').expect(400);
      expect(await ctx.prisma.prescriptionReport.count({ where: { prescriptionId: id } })).toBe(1);
    });
  });

  describe('delete and moderation', () => {
    it('lets only the uploader delete, and removes the image with it', async () => {
      const id = await uploadOk(UPLOADER);
      await addReading(id, READER_A, { text: 'goes too' }).expect(201);
      await http().delete(`/v1/prescriptions/${id}`).set('X-Device-Id', READER_A).expect(403);
      await http().delete(`/v1/prescriptions/${id}`).expect(400);
      expect((await http().delete(`/v1/prescriptions/${id}`).set('X-Device-Id', UPLOADER).expect(200)).body).toEqual({
        ok: true,
        deletedId: id,
      });
      await http().get(`/v1/prescriptions/${id}/image`).expect(404);
      expect(await ctx.prisma.prescriptionImage.count({ where: { prescriptionId: id } })).toBe(0);
      expect(await ctx.prisma.prescriptionTranscription.count({ where: { prescriptionId: id } })).toBe(0);
    });

    it('moderates only with the right admin token', async () => {
      const id = await uploadOk();
      await moderate(id, 'reject', 'wrong-token').expect(403);
      await http().post(`/v1/prescriptions/${id}/moderate`).send({ action: 'reject' }).expect(403);
      await moderate(id, 'delete').expect(400);
      expect((await moderate(id, 'reject').expect(200)).body).toEqual({
        ok: true,
        id,
        previousStatus: 'PENDING',
        status: 'REJECTED',
      });
      expect((await ctx.prisma.prescription.findUniqueOrThrow({ where: { id } })).status).toBe('REJECTED');
    });

    it('hides rejected and archived prescriptions, and approve restores them', async () => {
      const id = await uploadOk();
      const t = (await addReading(id, READER_A, { text: 'kept' }).expect(201)).body;
      await verify(t.id, READER_B).expect(200);

      for (const action of ['reject', 'archive']) {
        await moderate(id, action).expect(200);
        await http().get(`/v1/prescriptions/${id}`).expect(404);
        await http().get(`/v1/prescriptions/${id}/image`).expect(404);
        await http().get(`/v1/prescriptions/${id}/transcriptions`).expect(404);
        await vote(t.id, READER_C, 1).expect(404);
        const feed = (await http().get('/v1/prescriptions?limit=50').expect(200)).body;
        expect(feed.items.map((p: any) => p.id)).not.toContain(id);
      }
      const archived = (await http().get('/v1/prescriptions?status=ARCHIVED&limit=50').expect(200)).body;
      expect(archived.items.map((p: any) => p.id)).toContain(id);

      // It has a verified reading, so approve brings it back as VERIFIED.
      expect((await moderate(id, 'approve').expect(200)).body.status).toBe('VERIFIED');
      await http().get(`/v1/prescriptions/${id}`).expect(200);
    });

    it('lets the uploader delete a hidden prescription', async () => {
      const id = await uploadOk(UPLOADER);
      await moderate(id, 'reject').expect(200);
      await http().delete(`/v1/prescriptions/${id}`).set('X-Device-Id', UPLOADER).expect(200);
    });

    it('lists reports only with the admin token, hidden prescriptions included', async () => {
      await http().get('/v1/prescriptions/reports').expect(403);
      await http().get('/v1/prescriptions/reports').set('X-Admin-Token', 'wrong-token').expect(403);

      const id = await uploadOk();
      await http()
        .post(`/v1/prescriptions/${id}/report`)
        .set('X-Device-Id', READER_C)
        .send({ reason: 'CNIC visible in the corner' })
        .expect(201);
      await moderate(id, 'archive').expect(200);

      const { body } = await http().get('/v1/prescriptions/reports').set('X-Admin-Token', ADMIN).expect(200);
      expect(body.limit).toBe(50);
      expect(body.items[0]).toMatchObject({
        reason: 'CNIC visible in the corner',
        prescription: { id, status: 'ARCHIVED' },
      });
      expectNoDeviceIds(body);
    });

    it('refuses admin endpoints with 500 when ADMIN_TOKEN is not set', async () => {
      const saved = process.env.ADMIN_TOKEN;
      delete process.env.ADMIN_TOKEN;
      try {
        const { body } = await http().get('/v1/prescriptions/reports').set('X-Admin-Token', ADMIN).expect(500);
        expect(body.error.message).toBe('Admin moderation not configured');
        await moderate(1, 'reject').expect(500);
      } finally {
        process.env.ADMIN_TOKEN = saved;
      }
    });
  });
});
