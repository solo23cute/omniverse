shader_type spatial;
// Armyverse skin shader (character pass, docs/CHARACTER-PASS.md).
//
// The project renders with GL Compatibility, where Godot's built-in
// subsurface scattering does not run — so this shader fakes the two
// things that make skin read as skin instead of plastic:
//   1. WRAP LIGHTING — the diffuse terminator is softened and pushed
//      around the surface (wrap), so faces stop shading like hard clay.
//   2. TRANSMISSION — when the camera looks toward a light through the
//      surface (ears, nose rim, cheek edges), a warm red tint bleeds
//      through, the classic cheap-SSS tell.
// It consumes the procedural map set built by Army.skin_maps(): a
// denoised 2048 albedo, a pore/facial normal map, and a roughness map
// with an oily T-zone. Specular is a soft Blinn lobe scaled by the
// roughness map — broad and weak, like real skin, never a plastic
// hotspot.

render_mode depth_draw_opaque;

uniform sampler2D tex_albedo : source_color, filter_linear_mipmap_anisotropic, repeat_disable;
uniform sampler2D tex_normal : hint_normal, filter_linear_mipmap_anisotropic, repeat_disable;
uniform sampler2D tex_rough : filter_linear_mipmap_anisotropic, repeat_disable;
uniform float normal_strength : hint_range(0.0, 2.0) = 0.65;
uniform float wrap_amount : hint_range(0.0, 1.0) = 0.38;
uniform vec3 sss_tint : source_color = vec3(0.85, 0.22, 0.12);
uniform float sss_amount : hint_range(0.0, 2.0) = 0.55;
uniform float specular_amount : hint_range(0.0, 1.0) = 0.5;

void fragment() {
	ALBEDO = texture(tex_albedo, UV).rgb;
	NORMAL_MAP = texture(tex_normal, UV).rgb;
	NORMAL_MAP_DEPTH = normal_strength;
	ROUGHNESS = texture(tex_rough, UV).r;
	SPECULAR = 0.32;
	METALLIC = 0.0;
}

void light() {
	float ndl = dot(NORMAL, LIGHT);
	// wrapped diffuse: soft terminator, light bends around the form
	float wrapped = clamp((ndl + wrap_amount) / (1.0 + wrap_amount), 0.0, 1.0);
	DIFFUSE_LIGHT += ALBEDO * LIGHT_COLOR * ATTENUATION * wrapped;
	// transmission fake: strongest looking through thin, back-lit flesh
	float through = clamp(dot(VIEW, -LIGHT) * 0.5 + 0.5, 0.0, 1.0);
	float thin = pow(through, 2.5) * clamp(1.0 - abs(ndl), 0.0, 1.0);
	DIFFUSE_LIGHT += sss_tint * ALBEDO * LIGHT_COLOR * ATTENUATION * thin * sss_amount;
	// soft skin specular: broad lobe, weaker where the surface is rough
	vec3 hv = normalize(LIGHT + VIEW);
	float ndh = clamp(dot(NORMAL, hv), 0.0, 1.0);
	float shininess = mix(150.0, 28.0, ROUGHNESS);
	float spec = pow(ndh, shininess) * mix(0.5, 0.16, ROUGHNESS) * specular_amount;
	// fresnel sheen at grazing angles, kept very subtle
	float fres = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 3.0);
	spec += fres * 0.05 * (1.0 - ROUGHNESS);
	SPECULAR_LIGHT += LIGHT_COLOR * ATTENUATION * spec * wrapped;
}
