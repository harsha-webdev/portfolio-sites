<?php
/** Nueve: styles, the before/after shortcode and first-time page setup. */
if ( ! defined( 'ABSPATH' ) ) { exit; }

add_action( 'after_setup_theme', function () { add_editor_style( 'style.css' ); } );
add_action( 'wp_enqueue_scripts', function () { wp_enqueue_style( 'nueve', get_stylesheet_uri(), array(), wp_get_theme()->get( 'Version' ) ); } );
// Phones: links written as /contacto/ also work when WordPress lives in a subfolder.
add_filter( 'render_block', function ( $html ) {
	return preg_replace( '#href="/((?:servicios|nosotros|preguntas|contacto|gracias)/)"#', 'href="' . esc_url( home_url( '/' ) ) . '$1"', $html );
} );

require get_theme_file_path( 'antes-despues.php' );

/** Creates the pages from /content once, so every text can be edited in WordPress afterwards. */
function nueve_crear_paginas() {
	if ( get_option( 'nueve_listo' ) ) { return; }
	$paginas = array( 'inicio' => 'Inicio', 'servicios' => 'Servicios', 'nosotros' => 'Nosotros', 'preguntas' => 'Preguntas', 'contacto' => 'Contacto', 'gracias' => 'Gracias' );
	foreach ( $paginas as $slug => $titulo ) {
		if ( get_page_by_path( $slug ) ) { continue; }
		$id = wp_insert_post( array( 'post_type' => 'page', 'post_status' => 'publish', 'post_title' => $titulo, 'post_name' => $slug, 'post_content' => wp_slash( file_get_contents( get_theme_file_path( "content/$slug.html" ) ) ) ) );
		if ( 'inicio' === $slug ) { update_option( 'show_on_front', 'page' ); update_option( 'page_on_front', $id ); }
	}
	update_option( 'blogname', 'Casa Nueve' );
	update_option( 'blogdescription', 'Reformas de cocinas, baños y viviendas' );
	global $wp_rewrite; $wp_rewrite->set_permalink_structure( '/%postname%/' ); flush_rewrite_rules();
	update_option( 'nueve_listo', 1 );
}
add_action( 'after_switch_theme', 'nueve_crear_paginas' );
