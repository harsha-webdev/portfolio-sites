<?php
/**
 * Plugin Name: Nueve Consultas
 * Description: Formulario de contacto que guarda cada consulta en WordPress, avisa por correo y lleva a la página de agradecimiento. Uso: [nueve_formulario titulo="Escríbenos"]
 * Version: 1.0
 * Author: Hari Harsha
 * License: GPL-2.0-or-later
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

/* Enquiries live in their own private list in the dashboard. */
add_action( 'init', function () {
	register_post_type( 'nueve_consulta', array(
		'labels' => array( 'name' => 'Consultas', 'singular_name' => 'Consulta', 'all_items' => 'Todas las consultas', 'edit_item' => 'Ver consulta', 'not_found' => 'Todavía no hay consultas.' ),
		'public' => false, 'show_ui' => true, 'menu_icon' => 'dashicons-email-alt', 'menu_position' => 3, 'supports' => array( 'title', 'editor' ),
		'capability_type' => 'page', 'map_meta_cap' => true, 'capabilities' => array( 'create_posts' => 'do_not_allow' ),
	) );
} );
add_filter( 'manage_nueve_consulta_posts_columns', function () { return array( 'cb' => '<input type="checkbox">', 'title' => 'Nombre', 'telefono' => 'Teléfono', 'correo' => 'Correo electrónico', 'mensaje' => 'Mensaje', 'date' => 'Fecha' ); } );
add_action( 'manage_nueve_consulta_posts_custom_column', function ( $col, $id ) {
	if ( 'mensaje' === $col ) { echo esc_html( wp_trim_words( get_post_field( 'post_content', $id ), 16 ) ); }
	if ( 'telefono' === $col ) { $v = get_post_meta( $id, '_telefono', true ); echo '<a href="' . esc_url( 'tel:' . preg_replace( '/[^\d+]/', '', $v ) ) . '">' . esc_html( $v ) . '</a>'; }
	if ( 'correo' === $col ) { $v = get_post_meta( $id, '_correo', true ); echo '<a href="' . esc_url( 'mailto:' . $v ) . '">' . esc_html( $v ) . '</a>'; }
}, 10, 2 );

function nueve_validar( $d ) {
	$e = array();
	if ( '' === $d['nombre'] ) { $e['nombre'] = 'Escribe tu nombre.'; }
	if ( ! preg_match( '/^\+?[\d\s().-]{9,20}$/', $d['telefono'] ) || strlen( preg_replace( '/\D/', '', $d['telefono'] ) ) < 9 ) { $e['telefono'] = 'Escribe un teléfono de al menos 9 cifras.'; }
	if ( ! is_email( $d['correo'] ) ) { $e['correo'] = 'Escribe un correo válido, como ana@ejemplo.es.'; }
	if ( '' === $d['mensaje'] ) { $e['mensaje'] = 'Cuéntanos qué necesitas.'; }
	return $e;
}

$GLOBALS['nueve_form'] = array( 'd' => array(), 'e' => array() );
add_action( 'template_redirect', function () {
	if ( 'POST' !== ( $_SERVER['REQUEST_METHOD'] ?? '' ) || ! isset( $_POST['nueve_nonce'] ) ) { return; }
	$d = array(
		'nombre' => mb_substr( sanitize_text_field( wp_unslash( $_POST['nombre'] ?? '' ) ), 0, 120 ), 'telefono' => mb_substr( sanitize_text_field( wp_unslash( $_POST['telefono'] ?? '' ) ), 0, 30 ),
		'correo' => sanitize_email( wp_unslash( $_POST['correo'] ?? '' ) ), 'mensaje' => mb_substr( sanitize_textarea_field( wp_unslash( $_POST['mensaje'] ?? '' ) ), 0, 4000 ),
	);
	$e = wp_verify_nonce( sanitize_key( $_POST['nueve_nonce'] ), 'nueve_consulta' ) ? nueve_validar( $d ) : array( 'mensaje' => 'La página ha caducado. Vuelve a enviar el formulario.' );
	if ( $e ) { $GLOBALS['nueve_form'] = array( 'd' => $d, 'e' => $e ); return; }
	$gracias = get_page_by_path( 'gracias' ); $url = $gracias ? get_permalink( $gracias ) : home_url( '/' );
	if ( empty( $_POST['web'] ) ) { // The hidden "web" field is only ever filled in by bots.
		$id = wp_insert_post( array( 'post_type' => 'nueve_consulta', 'post_status' => 'private', 'post_title' => wp_slash( $d['nombre'] ), 'post_content' => wp_slash( $d['mensaje'] ), 'meta_input' => array( '_telefono' => wp_slash( $d['telefono'] ), '_correo' => $d['correo'] ) ), true );
		if ( is_wp_error( $id ) ) { $GLOBALS['nueve_form'] = array( 'd' => $d, 'e' => array( 'mensaje' => 'No hemos podido guardar tu mensaje. Inténtalo otra vez o llámanos.' ) ); return; }
		wp_mail( get_option( 'admin_email' ), 'Nueva consulta: ' . $d['nombre'], "Nombre: {$d['nombre']}\nTeléfono: {$d['telefono']}\nCorreo: {$d['correo']}\n\n{$d['mensaje']}", array( 'Reply-To: ' . $d['correo'] ) );
	}
	wp_safe_redirect( $url, 303 ); exit;
} );

add_shortcode( 'nueve_formulario', function ( $a ) {
	$a = shortcode_atts( array( 'titulo' => 'Escríbenos' ), $a ); $f = $GLOBALS['nueve_form'];
	wp_enqueue_script( 'nueve-form', plugins_url( 'form.js', __FILE__ ), array(), '1.0', true );
	$campo = function ( $id, $label, $tipo, $auto ) use ( $f ) {
		$v = $f['d'][ $id ] ?? ''; $e = $f['e'][ $id ] ?? ''; $x = ' id="nf-' . $id . '" name="' . $id . '" required aria-describedby="nf-' . $id . '-e"' . ( $e ? ' aria-invalid="true"' : '' );
		return '<div><label for="nf-' . $id . '">' . $label . '</label>' . ( 'area' === $tipo ? '<textarea' . $x . ' rows="4" maxlength="4000">' . esc_textarea( $v ) . '</textarea>' : '<input type="' . $tipo . '"' . $x . ' autocomplete="' . $auto . '" value="' . esc_attr( $v ) . '">' ) . '<span class="e" id="nf-' . $id . '-e">' . esc_html( $e ) . '</span></div>';
	};
	return '<form class="nf" method="post" id="formulario" novalidate><h2>' . esc_html( $a['titulo'] ) . '</h2><p>Todos los campos son obligatorios.</p>'
		. $campo( 'nombre', 'Nombre', 'text', 'name' ) . '<div class="dos">' . $campo( 'telefono', 'Teléfono', 'tel', 'tel' ) . $campo( 'correo', 'Correo electrónico', 'email', 'email' ) . '</div>' . $campo( 'mensaje', 'Mensaje', 'area', '' )
		. '<div class="miel" aria-hidden="true"><label>Web <input name="web" tabindex="-1" autocomplete="off"></label></div>' . wp_nonce_field( 'nueve_consulta', 'nueve_nonce', true, false )
		. '<button type="submit">Enviar mensaje</button><small>Usaremos tus datos solo para responderte.</small></form>';
} );
