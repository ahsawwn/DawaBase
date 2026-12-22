import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/design_tokens.dart';
import '../../../shared/widgets/nav_card.dart';

/// The Browse tab: entry points to the generic, category and manufacturer
/// lists.
class BrowseScreen extends StatelessWidget {
  const BrowseScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Browse')),
      body: ListView(
        padding: const EdgeInsets.all(DawaSpacing.lg),
        children: const [
          _BrowseTile(
            icon: Icons.science_outlined,
            title: 'Generics',
            subtitle: 'All generic compounds',
            location: '/generics',
          ),
          SizedBox(height: DawaSpacing.md),
          _BrowseTile(
            icon: Icons.category_outlined,
            title: 'Categories',
            subtitle: 'Drug categories',
            location: '/categories',
          ),
          SizedBox(height: DawaSpacing.md),
          _BrowseTile(
            icon: Icons.factory_outlined,
            title: 'Manufacturers',
            subtitle: 'Pharmaceutical companies',
            location: '/manufacturers',
          ),
        ],
      ),
    );
  }
}

class _BrowseTile extends StatelessWidget {
  const _BrowseTile({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.location,
  });

  final IconData icon;
  final String title;
  final String subtitle;
  final String location;

  @override
  Widget build(BuildContext context) {
    return NavCard(
      leading: Icon(icon),
      title: title,
      subtitle: subtitle,
      subtitleMaxLines: 1,
      onTap: () => context.push(location),
    );
  }
}
