# Lighthouse, 2026-12-14

Medido en local (astro preview) con Lighthouse 13.8.0, Chromium sin GPU.

| Página y perfil | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| contacto-desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms |
| contacto-mobile | 100 | 100 | 100 | 100 | 0.8 s | 0 | 0 ms |
| cotizar-desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms |
| cotizar-mobile | 100 | 100 | 100 | 100 | 0.8 s | 0 | 0 ms |
| estudio-desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 30 ms |
| estudio-mobile | 100 | 100 | 100 | 100 | 0.8 s | 0 | 20 ms |
| inicio-desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 50 ms |
| inicio-mobile | 100 | 100 | 100 | 100 | 1.1 s | 0 | 0 ms |
| preguntas-desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms |
| preguntas-mobile | 100 | 100 | 100 | 100 | 0.8 s | 0 | 0 ms |
| privacidad-desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms |
| privacidad-mobile | 100 | 100 | 100 | 100 | 0.8 s | 0 | 0 ms |
| proyectos-desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms |
| proyectos-mobile | 100 | 100 | 100 | 100 | 1.7 s | 0 | 0 ms |
| proyectos_eks-desktop | 100 | 100 | 100 | 100 | 0.5 s | 0 | 0 ms |
| proyectos_eks-mobile | 99 | 100 | 100 | 100 | 2.0 s | 0 | 0 ms |
| proyectos_soildesertech-desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms |
| proyectos_soildesertech-mobile | 100 | 100 | 100 | 100 | 1.3 s | 0 | 0 ms |
| servicios-desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms |
| servicios-mobile | 100 | 100 | 100 | 100 | 0.8 s | 0 | 0 ms |
| servicios_branding-desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 50 ms |
| servicios_branding-mobile | 100 | 100 | 100 | 100 | 1.1 s | 0 | 20 ms |
| servicios_diseno-web-desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 40 ms |
| servicios_diseno-web-mobile | 100 | 100 | 100 | 100 | 1.1 s | 0 | 0 ms |
| servicios_presencia-digital-desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 80 ms |
| servicios_presencia-digital-mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 10 ms |
| servicios_social-brand-kit-desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 60 ms |
| servicios_social-brand-kit-mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 10 ms |
| servicios_soluciones-integradas-desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 70 ms |
| servicios_soluciones-integradas-mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 10 ms |

## Cómo leer estos números

- Medido en un contenedor sin GPU, contra `astro preview`. Los valores en producción (CDN de Cloudflare, HTTP/3) deberían ser iguales o mejores en red, pero dependen del equipo de cada persona.
- En el perfil móvil, la figura 3D no se carga durante la medición: en pantallas táctiles se activa con el primer gesto. La puntuación refleja la carga inicial con la pose fija.
- INP solo se puede medir con usuarios reales (Search Console). TBT, su aproximación de laboratorio, está entre 0 y 160 ms.
- Los JSON completos no se suben al repositorio; se regeneran con `npm run lighthouse`.
