<?php
/** [nueve_antes_despues]: one kitchen drawn twice, revealed with a slider. */
function nueve_cocina( $nueva ) {
	$c = $nueva
		? array( 'pared' => '#fbd9d6', 'suelo' => '#d9a066', 'suelo2' => '#c98d52', 'mueble' => '#0f3d33', 'panel' => '#1a5446', 'tir' => '#e6e04a', 'enc' => '#fffaf2', 'azu' => '#e6e04a', 'junta' => '#fffbd0', 'cielo' => '#a9dcf0', 'marco' => '#ffffff', 'horno' => '#20302c' )
		: array( 'pared' => '#cfc5ab', 'suelo' => '#a39a86', 'suelo2' => '#8f8672', 'mueble' => '#8d6b46', 'panel' => '#7c5c3a', 'tir' => '#54422c', 'enc' => '#b9ad98', 'azu' => '#b9b79c', 'junta' => '#98967c', 'cielo' => '#b9c4c4', 'marco' => '#9b8f78', 'horno' => '#c9c3b5' );
	$s = '<rect width="1200" height="600" fill="' . $c['pared'] . '"/><rect y="500" width="1200" height="100" fill="' . $c['suelo'] . '"/>';
	for ( $x = 0; $x < 1200; $x += 100 ) { $s .= $nueva ? '<path d="M' . ( $x + 40 ) . ' 500 ' . ( $x - 10 ) . ' 600h4l50-100Z" fill="' . $c['suelo2'] . '"/>' : ( ( $x / 100 ) % 2 ? '<rect x="' . $x . '" y="500" width="100" height="50" fill="' . $c['suelo2'] . '"/>' : '<rect x="' . $x . '" y="550" width="100" height="50" fill="' . $c['suelo2'] . '"/>' ); }
	// Tiles
	$s .= '<rect x="90" y="230" width="1020" height="110" fill="' . $c['azu'] . '"/>';
	$tw = $nueva ? 60 : 36; $th = $nueva ? 27.5 : 36;
	for ( $y = 0, $r = 0; $y < 110; $y += $th, $r++ ) { $s .= '<path d="M90 ' . ( 230 + $y ) . 'h1020" stroke="' . $c['junta'] . '" stroke-width="3"/>'; for ( $x = ( $nueva && $r % 2 ) ? 30 : 0; $x < 1020; $x += $tw ) { $s .= '<path d="M' . ( 90 + $x ) . ' ' . ( 230 + $y ) . 'v' . min( $th, 110 - $y ) . '" stroke="' . $c['junta'] . '" stroke-width="3"/>'; } }
	// Window
	$s .= '<rect x="470" y="60" width="260" height="190" rx="4" fill="' . $c['marco'] . '"/><rect x="486" y="76" width="108" height="158" fill="' . $c['cielo'] . '"/><rect x="606" y="76" width="108" height="158" fill="' . $c['cielo'] . '"/>';
	if ( $nueva ) { $s .= '<path d="M486 234v-34q30-34 60-10 26-30 48-6v50ZM606 234v-46q34-22 58 4 26-18 50 2v40Z" fill="#6fae76"/>'; }
	// Upper units
	$puerta = function ( $x, $y, $w, $h, $giro = 0 ) use ( $c, $nueva ) { $t = $giro ? ' transform="rotate(' . $giro . ' ' . $x . ' ' . $y . ')"' : ''; return '<g' . $t . '><rect x="' . $x . '" y="' . $y . '" width="' . $w . '" height="' . $h . '" fill="' . $c['mueble'] . '"/><rect x="' . ( $x + 12 ) . '" y="' . ( $y + 12 ) . '" width="' . ( $w - 24 ) . '" height="' . ( $h - 24 ) . '" fill="' . $c['panel'] . '"/><rect x="' . ( $x + $w / 2 - 18 ) . '" y="' . ( $y + ( $h > 145 ? 20 : 20 ) ) . '" width="36" height="' . ( $nueva ? 7 : 9 ) . '" rx="3" fill="' . $c['tir'] . '"/></g>'; };
	if ( $nueva ) {
		$s .= $puerta( 90, 40, 160, 150 ) . $puerta( 254, 40, 160, 150 ) . '<rect x="786" y="150" width="324" height="14" fill="#c98d52"/><rect x="786" y="80" width="324" height="14" fill="#c98d52"/>';
		$s .= '<g fill="#fffaf2"><rect x="810" y="112" width="42" height="38" rx="6"/><rect x="862" y="122" width="34" height="28" rx="5"/></g><rect x="930" y="104" width="20" height="46" fill="#c42a5b"/><rect x="952" y="98" width="16" height="52" fill="#0f3d33"/><rect x="970" y="108" width="22" height="42" fill="#e6e04a"/><rect x="1036" y="52" width="34" height="28" rx="4" fill="#c42a5b"/><path d="M1053 54q-36-10-34-40 30 4 34 40 2-36 34-44 4 36-34 44Z" fill="#2c7a5c"/>';
	} else { $s .= $puerta( 90, 40, 160, 150 ) . $puerta( 254, 40, 160, 150, 4 ) . $puerta( 786, 40, 160, 150 ) . $puerta( 950, 40, 160, 150, -2 ); }
	// Worktop and base units
	$s .= '<rect x="78" y="340" width="1044" height="' . ( $nueva ? 18 : 22 ) . '" fill="' . $c['enc'] . '"/>';
	foreach ( array( 90, 254, 418, 746, 910 ) as $i => $x ) { $s .= $puerta( $x, 360, 910 === $x ? 200 : 160, 140, ( ! $nueva && 1 === $i ) ? 2 : 0 ); }
	$s .= '<rect x="582" y="360" width="160" height="140" fill="' . $c['horno'] . '"/><rect x="600" y="402" width="124" height="78" rx="5" fill="' . ( $nueva ? '#f0913f' : '#6f6a5f' ) . '"/><rect x="600" y="384" width="124" height="7" rx="3" fill="' . ( $nueva ? '#e6e04a' : '#8a8477' ) . '"/>';
	// Tap
	$s .= '<path d="M340 340v-46q0-26 26-26t26 26v8" fill="none" stroke="' . ( $nueva ? '#0f3d33' : '#8a8477' ) . '" stroke-width="9" stroke-linecap="round"/>';
	if ( $nueva ) { foreach ( array( 540, 662 ) as $x ) { $s .= '<path d="M' . $x . ' 0v110" stroke="#0f3d33" stroke-width="4"/><path d="M' . ( $x - 40 ) . ' 146q4-38 40-38t40 38Z" fill="#c42a5b"/><circle cx="' . $x . '" cy="149" r="10" fill="#fff6b8"/>'; } $s .= '<ellipse cx="850" cy="334" rx="52" ry="9" fill="#fffaf2"/><g fill="#ee7d2b"><circle cx="830" cy="318" r="15"/><circle cx="858" cy="316" r="16"/></g><circle cx="845" cy="302" r="14" fill="#f7a04a"/>'; }
	else { $s .= '<path d="M600 0v54" stroke="#4d4638" stroke-width="4"/><circle cx="600" cy="68" r="16" fill="#efe3a6"/><path d="M40 0 62 70 44 128 70 210" fill="none" stroke="#8a7f66" stroke-width="4"/><path d="M1130 90q40 60 10 130 40 30 60 10V60Z" fill="#b3a88b"/><rect x="270" y="266" width="36" height="36" fill="#cfc5ab"/><rect x="882" y="230" width="36" height="36" fill="#cfc5ab"/>'; }
	return '<svg class="' . ( $nueva ? 'des' : 'ant' ) . '" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' . $s . '</svg>';
}
add_shortcode( 'nueve_antes_despues', function () {
	return '<div class="ad">' . nueve_cocina( false ) . nueve_cocina( true ) . '<b class="a1">Antes</b><b class="a2">Después</b><span class="raya"></span><input type="range" min="2" max="98" value="50" aria-label="Desliza para comparar la cocina antes y después" oninput="this.parentNode.style.setProperty(\'--p\',this.value+\'%\')"></div>';
} );
