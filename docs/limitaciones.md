# Limitaciones conocidas

- **No está publicado.** No se creó ninguna cuenta ni dominio. El formulario no puede enviar correos hasta configurar Resend; mientras tanto responde que el envío no está activo (no simula éxito).
- **Alcances de servicios sin aprobar.** Los textos de servicios son una propuesta basada en el portafolio y el Brand Book.
- **Tres proyectos reales** (EKS, Soil Desert Technologies, AgroHubs). Otros trabajos esperan permiso de los clientes.
- **Rendimiento medido en laboratorio.** Lighthouse se corrió en local, en un contenedor sin GPU. Los valores reales (Core Web Vitals de usuarios) solo se sabrán con tráfico, en Search Console. INP no se puede medir en laboratorio; TBT es su aproximación.
- **El 3D no entra en la medición móvil de Lighthouse.** En pantallas táctiles la figura 3D se carga después del primer gesto, así que la puntuación móvil refleja la carga inicial con la pose fija. Cuando el 3D se activa en un teléfono, Three.js (unos 150 KB comprimidos) se descarga y compila en ese momento. En equipos con poca memoria, pocos núcleos, ahorro de datos o movimiento reducido, nunca se carga.
- **Probado en Chromium.** Las pruebas automáticas corren en Chromium. Safari y Firefox deben revisarse a mano antes de publicar, en especial el 3D (WebGL) y `:has()` en el formulario (soportado por los navegadores actuales).
- **Formulario sin JavaScript con Turnstile.** Si Turnstile está activo, el envío requiere JavaScript.
- **Logo vectorizado** desde PNG, no desde el maestro original.
- **Sin analítica** ni Perfil de Empresa de Google configurados.
