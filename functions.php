<?php
// Add custom Theme Functions here

$site_url = get_site_url();

$domain_name = wp_parse_url($site_url, PHP_URL_HOST);

$update_option_data = array(
    'id'           => 'new_id_123456',
    'type'         => 'PUBLIC',
    'domain'       => $domain_name,
    'registeredAt' => '2021-07-18T12:51:10.826Z',
    'purchaseCode' => 'abcd1234-5678-90ef-ghij-klmnopqrstuv',
    'licenseType'  => 'Regular License',
    'errors'       => array(),
    'show_notice'  => false
);

update_option('flatsome_registration', $update_option_data, 'yes');

add_action('init', function () {
    remove_action('admin_notices', 'flatsome_status_check_admin_notice');
    remove_action('admin_notices', 'flatsome_maintenance_admin_notice');
    remove_filter('pre_set_site_transient_update_themes', 'flatsome_get_update_info', 1, 999999);
    remove_filter('pre_set_site_transient_update_themes', 'flatsome_get_update_info', 1, 999999);
});


function add_google_tag() {
    ?>
	<!-- Google tag (gtag.js) -->
	<script async src="https://www.googletagmanager.com/gtag/js?id=G-0N8MT76PXT"></script>
	<script>
	  window.dataLayer = window.dataLayer || [];
	  function gtag(){dataLayer.push(arguments);}
	  gtag('js', new Date());

	  gtag('config', 'G-0N8MT76PXT');
	</script>
    <?php
}
add_action('wp_head', 'add_google_tag');

add_action( 'wp_login', 'my_save_user_login_ip', 10, 2 );
function my_save_user_login_ip( $user_login, $user ) {
    $ip = my_get_user_ip();
    if ( $ip && $ip !== 'unknown' ) {
        update_user_meta( $user->ID, 'last_login_ip', $ip );
        update_user_meta( $user->ID, 'last_login_time', current_time( 'mysql' ) );
    }
}

function my_get_user_ip() {
    if ( ! empty( $_SERVER['HTTP_CLIENT_IP'] ) ) {
        $ip = $_SERVER['HTTP_CLIENT_IP'];
    } elseif ( ! empty( $_SERVER['HTTP_X_FORWARDED_FOR'] ) ) {
        $ip = $_SERVER['HTTP_X_FORWARDED_FOR'];
    } else {
        $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    }
    return sanitize_text_field( $ip );
}

add_action( 'show_user_profile', 'my_show_last_login_info' );
add_action( 'edit_user_profile', 'my_show_last_login_info' );
function my_show_last_login_info( $user ) {
    $ip   = get_user_meta( $user->ID, 'last_login_ip', true );
    $time = get_user_meta( $user->ID, 'last_login_time', true );
    ?>
    <h2>Login info</h2>
    <table class="form-table">
      <tr>
        <th><label>Last login IP</label></th>
        <td><?php echo esc_html( $ip ? $ip : '—' ); ?></td>
      </tr>
      <tr>
        <th><label>Last login time</label></th>
        <td><?php echo esc_html( $time ? $time : '—' ); ?></td>
      </tr>
    </table>
    <?php
}


add_action('admin_head', 'my_custom_admin_css');

function my_custom_admin_css() {
  echo '<style>
    table.wp-list-table td.column-thumb img {
    max-width: 150px;
    max-height: 150px
	}
	table.wp-list-table .column-thumb {
    width: 152px;
	}
	table.wp-list-table .column-name {
    width: 15%;
	}
  </style>';
}

add_action( 'flatsome_before_header', 'raja_render_welcome_bar', 5 );
function raja_render_welcome_bar() {
    if ( is_admin() ) {
        return;
    }

    echo '<div class="raja-welcome-bar"><p>Welcome to Raja Boxing</p></div>';
}


// Block unauthenticated add_to_wishlist requests
add_action( 'init', function() {
    if ( ! is_user_logged_in() &&
         isset( $_GET['add_to_wishlist'] ) ) {
        wp_die( 'Unauthorized', 403 );
    }
});


// Enqueue modular Raja Boxing stylesheets in Flatsome Child Theme
add_action( 'wp_enqueue_scripts', 'raja_enqueue_modular_styles', 30 );
function raja_enqueue_modular_styles() {
    $theme_dir = get_stylesheet_directory();
    $theme_uri = get_stylesheet_directory_uri();

    $files = array(
        'raja-base'       => '/raja-base.css',
        'raja-banners'    => '/raja-banners.css',
        'raja-products'   => '/raja-products.css',
        'raja-effects'    => '/raja-effects.css',
        'raja-responsive' => '/raja-responsive.css',
    );

    $prev_deps = array( 'flatsome-style' );

    foreach ( $files as $handle => $rel_path ) {
        $full_path = $theme_dir . $rel_path;
        if ( file_exists( $full_path ) ) {
            $ver = filemtime( $full_path );
            wp_enqueue_style( $handle, $theme_uri . $rel_path, $prev_deps, $ver );
            $prev_deps = array( $handle );
        }
    }
}

add_action( 'wp_enqueue_scripts', 'raja_enqueue_home_promo_popup', 35 );
function raja_enqueue_home_promo_popup() {
    if ( ! is_front_page() ) {
        return;
    }

    $script_path = get_stylesheet_directory() . '/raja-home-promo-popup.js';
    if ( file_exists( $script_path ) ) {
        wp_enqueue_script(
            'raja-home-promo-popup',
            get_stylesheet_directory_uri() . '/raja-home-promo-popup.js',
            array(),
            filemtime( $script_path ),
            true
        );
    }
}

add_action( 'wp_enqueue_scripts', function () {
    wp_enqueue_style(
        'raja-clover-font',
        'https://fonts.googleapis.com/css2?family=Cinzel:wght@700;900&family=Montserrat:wght@700;800;900&display=swap',
        array(),
        null
    );
}, 5 );

/* ปุ่มค้นหาแว่นขยายต่อท้ายเมนูหลัก พร้อมช่องค้นหา Black-Gold ตอน hover */
add_filter( 'wp_nav_menu_items', function ( $items, $args ) {
    if ( ! is_admin() && isset( $args->theme_location ) && $args->theme_location === 'primary' ) {
        $action_url = esc_url( home_url( '/' ) );
        $post_type_input = class_exists( 'WooCommerce' )
            ? '<input type="hidden" name="post_type" value="product" />'
            : '';

        $search_item = '<li class="menu-item raja-nav-search-item">'
            . '<a href="#search-lightbox" data-open="#search-lightbox" aria-label="Search" class="raja-nav-search-link">'
            . '<i class="icon-search"></i>'
            . '</a>'
            . '<div class="raja-hover-search-panel">'
            . '<form role="search" method="get" class="raja-hover-search-form" action="' . $action_url . '">'
            . '<i class="icon-search raja-hover-search-ico"></i>'
            . '<input type="search" class="raja-hover-search-input" placeholder="Search gear, gloves, bundles..." value="" name="s" autocomplete="off" />'
            . $post_type_input
            . '<button type="submit" class="raja-hover-search-submit" aria-label="Submit search">GO</button>'
            . '</form>'
            . '</div>'
            . '</li>';

        $items .= $search_item;
    }
    return $items;
}, 20, 2 );



