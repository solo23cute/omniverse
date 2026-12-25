shader_type spatial;
render_mode blend_mix, depth_prepass_alpha, specular_schlick_ggx, diffuse_burley;

// Armyverse water — the detail pass's "water done right": animated waves
// computed in WORLD space (so the ocean plane, the Mangrove channels and
// the little plaza fountain all ripple at the same believable scale),
// fresnel mixing deep water colour into sky reflection, crest sparkle.
// Normals are built from the wave slope and transformed properly into
// view space. Suited to the GL Compatibility renderer: no depth tricks.

uniform vec4 deep_color : source_color = vec4(0.02, 0.16, 0.28, 0.88);
uniform vec4 sky_color : source_color = vec4(0.45, 0.65, 0.85, 0.88);
uniform float wave_speed : hint_range(0.0, 4.0) = 1.0;
uniform float wave_scale : hint_range(0.02, 2.0) = 0.35;
uniform float wave_height : hint_range(0.0, 0.6) = 0.22;
uniform float choppiness : hint_range(0.0, 1.0) = 0.55;

varying vec3 world_pos;

void vertex() {
	world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

float wave_h(vec2 p, float t) {
	float h = 0.0;
	h += sin(p.x * wave_scale + t * 1.3) * 0.55;
	h += sin(p.y * wave_scale * 1.3 - t * 1.7) * 0.35;
	h += sin((p.x + p.y) * wave_scale * 2.3 + t * 2.6) * 0.22 * choppiness;
	h += sin(length(p - vec2(sin(t * 0.23) * 40.0, cos(t * 0.19) * 40.0)) * wave_scale * 0.7 - t) * 0.18;
	return h;
}

void fragment() {
	float t = TIME * wave_speed;
	vec2 p = world_pos.xz;
	float e = 0.6;
	float h = wave_h(p, t);
	float hx = wave_h(p + vec2(e, 0.0), t);
	float hz = wave_h(p + vec2(0.0, e), t);
	// world-space slope -> view-space normal (water is horizontal)
	vec3 up_v = normalize((VIEW_MATRIX * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
	vec3 ax_v = normalize((VIEW_MATRIX * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
	vec3 az_v = normalize((VIEW_MATRIX * vec4(0.0, 0.0, 1.0, 0.0)).xyz);
	vec3 n = normalize(up_v + ax_v * ((h - hx) / e * wave_height) + az_v * ((h - hz) / e * wave_height));
	NORMAL = n;
	float fres = pow(1.0 - max(dot(normalize(VIEW), n), 0.0), 3.0);
	vec3 col = mix(deep_color.rgb, sky_color.rgb, clamp(fres * 0.85 + 0.12, 0.0, 1.0));
	ALBEDO = col;
	ALPHA = mix(deep_color.a, sky_color.a, fres * 0.4);
	ROUGHNESS = 0.08 + choppiness * 0.1;
	SPECULAR = 0.65;
	float sparkle = smoothstep(0.92, 1.0, h * 0.5 + 0.5) * 0.25;
	EMISSION = sky_color.rgb * sparkle;
}
