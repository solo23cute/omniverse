shader_type spatial;
// Puffle fuzz shell (realism pass): a slightly larger sphere rendered
// back-face-culled with a fresnel rim, so the creature's silhouette goes
// soft and furry instead of ending in a hard plastic edge. The puffle is
// an ALIEN animal — this keeps its own round style and gives it the
// detail of a believable creature, not an Earth-animal coat.
render_mode blend_mix, depth_prepass_alpha, cull_front;

uniform vec4 tint : source_color = vec4(0.60, 0.48, 0.95, 1.0);
uniform float strength : hint_range(0.0, 1.0) = 0.6;

void fragment() {
	float fr = pow(1.0 - abs(dot(NORMAL, VIEW)), 2.4);
	ALBEDO = tint.rgb;
	ALPHA = fr * strength;
	ROUGHNESS = 1.0;
	SPECULAR = 0.25;
}
