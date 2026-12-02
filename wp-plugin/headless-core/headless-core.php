<?php
/**
 * Plugin Name: Headless Core
 * Version: 1.0.0
 * Author: Starter Core
 */

if (!defined('ABSPATH')) {
    exit;
}

class Headless_Core_Plugin {
    public function __construct() {
        add_action('init', [$this, 'register_post_types']);
        add_action('admin_menu', [$this, 'add_settings_page']);
        add_action('admin_init', [$this, 'register_settings']);
        add_action('rest_api_init', [$this, 'register_rest_fields']);
        add_action('rest_api_init', [$this, 'register_custom_routes']);
        add_action('save_post', [$this, 'revalidate_on_post_change'], 20, 2);
        add_action('delete_post', [$this, 'revalidate_on_post_delete'], 20);
        add_action('wp_update_nav_menu', [$this, 'revalidate_global']);
        add_action('acf/save_post', [$this, 'revalidate_on_acf_options'], 20);
        add_filter('rest_allow_anonymous_comments', '__return_true');
    }

    public function register_post_types() {
        register_post_type('hc_contact', [
            'labels' => [
                'name' => 'پیام‌های تماس',
                'singular_name' => 'پیام تماس',
            ],
            'public' => false,
            'show_ui' => true,
            'show_in_menu' => true,
            'menu_icon' => 'dashicons-email-alt',
            'supports' => ['title', 'editor'],
            'capabilities' => [
                'create_posts' => 'do_not_allow',
            ],
            'map_meta_cap' => true,
        ]);

        register_post_type('testimonial', [
            'labels' => [
                'name' => 'نظرات مشتریان',
                'singular_name' => 'نظر مشتری',
            ],
            'public' => true,
            'show_in_rest' => true,
            'rest_base' => 'testimonials',
            'menu_icon' => 'dashicons-format-quote',
            'supports' => ['title', 'editor', 'excerpt', 'thumbnail'],
            'has_archive' => false,
        ]);
    }

    public function add_settings_page() {
        add_options_page(
            'Headless Core',
            'Headless Core',
            'manage_options',
            'headless-core',
            [$this, 'render_settings_page']
        );
    }

    public function register_settings() {
        register_setting('headless_core_group', 'headless_core_revalidate_url', [
            'type' => 'string',
            'sanitize_callback' => 'esc_url_raw',
        ]);
        register_setting('headless_core_group', 'headless_core_revalidate_secret', [
            'type' => 'string',
            'sanitize_callback' => 'sanitize_text_field',
        ]);
    }

    public function render_settings_page() {
        $url = get_option('headless_core_revalidate_url', '');
        $secret = get_option('headless_core_revalidate_secret', '');
        ?>
        <div class="wrap">
            <h1>Headless Core Settings</h1>
            <form method="post" action="options.php">
                <?php settings_fields('headless_core_group'); ?>
                <table class="form-table">
                    <tr>
                        <th scope="row"><label for="headless_core_revalidate_url">Next.js Revalidate URL</label></th>
                        <td>
                            <input name="headless_core_revalidate_url" type="url" id="headless_core_revalidate_url" value="<?php echo esc_attr($url); ?>" class="regular-text" placeholder="https://example.com/api/revalidate" />
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label for="headless_core_revalidate_secret">Revalidate Secret</label></th>
                        <td>
                            <input name="headless_core_revalidate_secret" type="text" id="headless_core_revalidate_secret" value="<?php echo esc_attr($secret); ?>" class="regular-text" />
                        </td>
                    </tr>
                </table>
                <?php submit_button(); ?>
            </form>
        </div>
        <?php
    }

    public function register_rest_fields() {
        $post_types = get_post_types(['show_in_rest' => true], 'names');

        foreach ($post_types as $post_type) {
            register_rest_field($post_type, 'featured_image_data', [
                'get_callback' => [$this, 'get_featured_image_data'],
                'schema' => null,
            ]);

            register_rest_field($post_type, 'acf_fields', [
                'get_callback' => [$this, 'get_acf_fields'],
                'schema' => null,
            ]);

            register_rest_field($post_type, 'taxonomies_data', [
                'get_callback' => [$this, 'get_taxonomies_data'],
                'schema' => null,
            ]);

            register_rest_field($post_type, 'seo_data', [
                'get_callback' => [$this, 'get_seo_data'],
                'schema' => null,
            ]);
        }
    }

    public function get_featured_image_data($object) {
        $thumbnail_id = get_post_thumbnail_id($object['id']);
        if (!$thumbnail_id) {
            return null;
        }

        $image = wp_get_attachment_image_src($thumbnail_id, 'full');
        if (!$image) {
            return null;
        }

        return [
            'id' => (int) $thumbnail_id,
            'url' => $image[0],
            'width' => (int) $image[1],
            'height' => (int) $image[2],
            'alt' => get_post_meta($thumbnail_id, '_wp_attachment_image_alt', true) ?: get_the_title($object['id']),
        ];
    }

    public function get_acf_fields($object) {
        if (!function_exists('get_fields')) {
            return null;
        }
        $fields = get_fields($object['id']);
        return $fields ?: null;
    }

    public function get_taxonomies_data($object) {
        $taxonomies = get_object_taxonomies($object['type'], 'names');
        $result = [];

        foreach ($taxonomies as $taxonomy) {
            $terms = get_the_terms($object['id'], $taxonomy);
            if (!empty($terms) && !is_wp_error($terms)) {
                $result[$taxonomy] = array_map(function ($term) {
                    return [
                        'id' => $term->term_id,
                        'name' => $term->name,
                        'slug' => $term->slug,
                    ];
                }, $terms);
            }
        }

        return $result;
    }

    public function get_seo_data($object) {
        $post_id = $object['id'];
        $title = get_the_title($post_id);
        $description = wp_strip_all_tags(get_the_excerpt($post_id));
        $canonical = get_permalink($post_id);
        $og_image = get_the_post_thumbnail_url($post_id, 'full') ?: null;

        if (defined('RANK_MATH_VERSION')) {
            $rm_title = get_post_meta($post_id, 'rank_math_title', true);
            $rm_desc = get_post_meta($post_id, 'rank_math_description', true);
            $rm_canonical = get_post_meta($post_id, 'rank_math_canonical_url', true);
            $rm_og = get_post_meta($post_id, 'rank_math_facebook_image', true);

            if ($rm_title) $title = $rm_title;
            if ($rm_desc) $description = $rm_desc;
            if ($rm_canonical) $canonical = $rm_canonical;
            if ($rm_og) $og_image = $rm_og;
        } elseif (defined('WPSEO_VERSION')) {
            $yoast_title = get_post_meta($post_id, '_yoast_wpseo_title', true);
            $yoast_desc = get_post_meta($post_id, '_yoast_wpseo_metadesc', true);
            $yoast_canonical = get_post_meta($post_id, '_yoast_wpseo_canonical', true);
            $yoast_og = get_post_meta($post_id, '_yoast_wpseo_opengraph-image', true);

            if ($yoast_title) $title = $yoast_title;
            if ($yoast_desc) $description = $yoast_desc;
            if ($yoast_canonical) $canonical = $yoast_canonical;
            if ($yoast_og) $og_image = $yoast_og;
        }

        return [
            'title' => html_entity_decode($title, ENT_QUOTES, 'UTF-8'),
            'description' => html_entity_decode($description, ENT_QUOTES, 'UTF-8'),
            'canonical' => $canonical,
            'ogImage' => $og_image,
        ];
    }

    public function register_custom_routes() {
        register_rest_route('core/v1', '/init', [
            'methods' => 'GET',
            'callback' => [$this, 'get_init_data'],
            'permission_callback' => '__return_true',
        ]);

        register_rest_route('core/v1', '/contact', [
            'methods' => 'POST',
            'callback' => [$this, 'handle_contact_submission'],
            'permission_callback' => '__return_true',
        ]);

        register_rest_route('core/v1', '/product-reviews', [
            'methods' => 'POST',
            'callback' => [$this, 'handle_product_review_submission'],
            'permission_callback' => '__return_true',
        ]);
    }

    public function handle_contact_submission(WP_REST_Request $request) {
        $params = $request->get_json_params();
        $name = sanitize_text_field($params['name'] ?? '');
        $email = sanitize_email($params['email'] ?? '');
        $phone = sanitize_text_field($params['phone'] ?? '');
        $message = sanitize_textarea_field($params['message'] ?? '');

        if (empty($name) || empty($email) || !is_email($email) || empty($message)) {
            return new WP_REST_Response([
                'success' => false,
                'message' => 'اطلاعات ارسالی ناقص یا نامعتبر است.',
            ], 400);
        }

        $content = "نام: {$name}\nایمیل: {$email}\n";
        if (!empty($phone)) {
            $content .= "شماره تماس: {$phone}\n";
        }
        $content .= "\nمتن پیام:\n{$message}";

        $post_id = wp_insert_post([
            'post_type' => 'hc_contact',
            'post_status' => 'publish',
            'post_title' => sprintf('%s (%s)', $name, $phone ?: $email),
            'post_content' => $content,
        ]);

        if (is_wp_error($post_id)) {
            return new WP_REST_Response([
                'success' => false,
                'message' => 'خطا در ثبت پیام.',
            ], 500);
        }

        $admin_email = get_option('admin_email');
        if ($admin_email) {
            wp_mail(
                $admin_email,
                sprintf('پیام جدید از فرم تماس: %s', $name),
                $content,
                ['Reply-To: ' . $name . ' <' . $email . '>']
            );
        }

        return new WP_REST_Response([
            'success' => true,
            'id' => $post_id,
        ], 201);
    }

    public function handle_product_review_submission(WP_REST_Request $request) {
        $params = $request->get_json_params();
        $product_id = absint($params['productId'] ?? 0);
        $author_name = sanitize_text_field($params['authorName'] ?? '');
        $author_email = sanitize_email($params['authorEmail'] ?? '');
        $content = sanitize_textarea_field($params['content'] ?? '');
        $rating = absint($params['rating'] ?? 5);

        if (!$product_id || get_post_type($product_id) !== 'product') {
            return new WP_REST_Response([
                'success' => false,
                'message' => 'محصول مورد نظر یافت نشد.',
            ], 404);
        }

        if (empty($author_name) || empty($author_email) || !is_email($author_email) || empty($content)) {
            return new WP_REST_Response([
                'success' => false,
                'message' => 'اطلاعات واردشده ناقص یا نامعتبر است.',
            ], 400);
        }

        if ($rating < 1 || $rating > 5) {
            $rating = 5;
        }

        $comment_id = wp_insert_comment([
            'comment_post_ID' => $product_id,
            'comment_author' => $author_name,
            'comment_author_email' => $author_email,
            'comment_content' => $content,
            'comment_type' => 'review',
            'comment_approved' => 0,
        ]);

        if (!$comment_id || is_wp_error($comment_id)) {
            return new WP_REST_Response([
                'success' => false,
                'message' => 'خطا در ثبت دیدگاه.',
            ], 500);
        }

        add_comment_meta($comment_id, 'rating', $rating, true);

        return new WP_REST_Response([
            'success' => true,
            'id' => $comment_id,
        ], 201);
    }

    public function get_init_data() {
        $custom_logo_id = get_theme_mod('custom_logo');
        $logo_url = $custom_logo_id ? wp_get_attachment_image_url($custom_logo_id, 'full') : null;

        $locations = get_nav_menu_locations();
        $menus = [];

        foreach ($locations as $location => $menu_id) {
            $items = wp_get_nav_menu_items($menu_id);
            $menus[$location] = $items ? $this->build_menu_tree($items) : [];
        }

        $options = function_exists('get_fields') ? (get_fields('option') ?: null) : null;

        return rest_ensure_response([
            'site' => [
                'name' => get_bloginfo('name'),
                'description' => get_bloginfo('description'),
                'url' => get_site_url(),
                'logo' => $logo_url,
            ],
            'menus' => $menus,
            'options' => $options,
        ]);
    }

    private function build_menu_tree($items, $parent_id = 0) {
        $branch = [];
        $site_url = get_site_url();

        foreach ($items as $item) {
            if ((int) $item->menu_item_parent === (int) $parent_id) {
                $relative_url = str_replace($site_url, '', $item->url);
                $children = $this->build_menu_tree($items, $item->ID);

                $branch[] = [
                    'id' => (int) $item->ID,
                    'title' => $item->title,
                    'url' => $relative_url ?: '/',
                    'target' => $item->target ?: '_self',
                    'children' => $children,
                ];
            }
        }

        return $branch;
    }

    public function revalidate_on_post_change($post_id, $post) {
        if (wp_is_post_revision($post_id) || wp_is_post_autosave($post_id)) {
            return;
        }

        $pt_obj = get_post_type_object($post->post_type);
        if (!$pt_obj || empty($pt_obj->show_in_rest)) {
            return;
        }

        $rest_base = !empty($pt_obj->rest_base) ? $pt_obj->rest_base : $post->post_type;
        $tags = [$rest_base, "{$rest_base}-{$post->post_name}"];

        $this->send_revalidate_request($tags);
    }

    public function revalidate_on_post_delete($post_id) {
        $post = get_post($post_id);
        if (!$post) {
            return;
        }

        $pt_obj = get_post_type_object($post->post_type);
        if (!$pt_obj || empty($pt_obj->show_in_rest)) {
            return;
        }

        $rest_base = !empty($pt_obj->rest_base) ? $pt_obj->rest_base : $post->post_type;
        $this->send_revalidate_request([$rest_base]);
    }

    public function revalidate_global() {
        $this->send_revalidate_request(['global']);
    }

    public function revalidate_on_acf_options($post_id) {
        if ($post_id === 'options' || $post_id === 'option') {
            $this->revalidate_global();
        }
    }

    private function send_revalidate_request($tags) {
        $url = get_option('headless_core_revalidate_url');
        $secret = get_option('headless_core_revalidate_secret');

        if (empty($url) || empty($secret)) {
            return;
        }

        wp_remote_post($url, [
            'timeout' => 5,
            'blocking' => false,
            'headers' => [
                'Content-Type' => 'application/json',
                'x-revalidate-secret' => $secret,
            ],
            'body' => wp_json_encode(['tags' => array_values(array_unique($tags))]),
        ]);
    }
}

new Headless_Core_Plugin();