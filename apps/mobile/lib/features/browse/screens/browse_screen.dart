import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

/// The Browse tab: entry points to the generic, category and manufacturer
/// lists.
class BrowseScreen extends StatelessWidget {
  const BrowseScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Browse')),
      body: ListView(
        children: const [
          _BrowseTile(
            icon: Icons.science_outlined,
            title: 'Generics',
            subtitle: 'Active ingredients and the brands that contain them',
            location: '/generics',
          ),
          _BrowseTile(
            icon: Icons.category_outlined,
            title: 'Categories',
            subtitle: 'Medicines grouped by therapeutic use',
            location: '/categories',
          ),
          _BrowseTile(
            icon: Icons.factory_outlined,
            title: 'Manufacturers',
            subtitle: 'Pharmaceutical companies and their products',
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
    return ListTile(
      leading: Icon(icon),
      title: Text(title),
      subtitle: Text(subtitle),
      trailing: const Icon(Icons.chevron_right),
      onTap: () => context.push(location),
    );
  }
}
