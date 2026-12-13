#pragma phaserTemplate(shaderName)

precision mediump float;

uniform sampler2D uMainSampler;
uniform vec2 uResolution;
uniform float uThickness;
uniform vec3 uColor;

varying vec2 outTexCoord;

#pragma phaserTemplate(fragmentHeader)

void main ()
{
    vec4 base = boundedSampler(uMainSampler, outTexCoord);
    vec2 texel = uThickness / uResolution;
    float alpha = 0.0;

    for (float i = 0.0; i < 16.0; i++)
    {
        float angle = i * 0.3927;
        alpha = max(alpha, boundedSampler(uMainSampler, outTexCoord + vec2(cos(angle), sin(angle)) * texel).a);
    }

    vec4 outline = vec4(uColor, 1.0) * alpha;

    gl_FragColor = base + outline * (1.0 - base.a);
}
