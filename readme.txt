=== LeMoveCATA ===
Contributors: laobuluo
Tags: category, taxonomy, bulk, posts, move
Requires at least: 5.0
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.3.5
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Bulk move WordPress posts between categories with search, filters, pagination, and multiple post types.

== Description ==

LeMoveCATA is an admin tool that helps you move multiple posts from one category to another. It is useful for reorganizing content, cleaning up old sections, and managing large archives.

**Features**

* Bulk move posts between hierarchical taxonomies
* Keep or replace existing terms
* Search by keyword and filter by term
* Paginated lists for large sites
* Support for public post types with hierarchical taxonomies
* Responsive admin interface

**Author and support**

This plugin is developed by **LaoJiang Studio** and maintained by LaoJiang.

WordPress.org profile: https://www.laojiang.me/lemovecata.html

== Installation ==

1. Upload the plugin to `/wp-content/plugins/lemovecata`
2. Activate it through the Plugins menu
3. Go to Settings → Bulk Move Categories

== Frequently Asked Questions ==

= Why are some posts skipped? =

Posts are skipped when they already belong only to the target term, or when the current user cannot edit them.

= How many posts can I move at once? =

Up to 100 posts per batch. Split larger jobs into multiple batches.

= Does moving categories change other post content? =

No. Only the selected taxonomy terms are updated.

= Are custom post types supported? =

Yes, public post types that use hierarchical taxonomies are supported.

== Changelog ==

= 1.3.5 =
* Use WordPress.org profile URLs for Plugin URI and Author URI
* Remove bundled translation files; translations will use translate.wordpress.org

= 1.3.4 =
* Maintenance release

= 1.3.3 =
* Fix Plugin Check findings for i18n, readme language, and coding standards

= 1.3.2 =
* Fix footer QR code centering on the settings page

= 1.3.1 =
* Register activation hook at the main plugin file top level
* Add uninstall.php and clean up plugin options
* Complete plugin headers and translation strings
* Remove unused assets

= 1.3.0 =
* Remove operation logs
* Add multi post type and taxonomy support
* Improve compatibility with older WordPress versions

= 1.2.2 =
* Fix post list loading failures
* Fix garbled characters on the logs page

= 1.0.0 =
* Initial release

== Upgrade Notice ==

= 1.3.5 =
Recommended update for WordPress.org review feedback on URLs and translations.
