-- ============================================================
-- Datos de prueba SGI Fase 6 — Auditorías y Revisión por la Dirección
-- Mall Calama · Región de Antofagasta
-- ============================================================

-- ── AUDITORÍAS INTERNAS (Cláusula 9.2) ──────────────────────

INSERT INTO sgi_auditorias (codigo, tipo, norma_sgi, alcance, criterios, auditor, area_auditada, fecha_planificada, fecha_realizada, estado, n_nc, n_observaciones, n_oportunidades, conclusion) VALUES

('AUD-2025-01',
 'Interna', 'Todas',
 'Auditoría integrada del SGI — alcance total (9001 + 14001 + 45001)',
 'ISO 9001:2015, ISO 14001:2015, ISO 45001:2018, Procedimientos internos SGI',
 'Daniel Galleguillos (Auditor Líder) / Asesor externo',
 'Todas las áreas del Mall Calama',
 '2025-06-15', '2025-06-18',
 'Completada', 2, 5, 3,
 'El SGI demuestra implementación satisfactoria en sus etapas iniciales. Se identificaron 2 NC menores: ausencia de registros de calibración de equipos de medición (9001 cl.7.1.5) y un aspecto ambiental no actualizado tras ampliación de food court (14001 cl.6.1.2). Observaciones relacionadas principalmente con consistencia documental. Oportunidades de mejora en integración de indicadores entre sistemas.'),

('AUD-2025-02',
 'Interna', '45001',
 'Auditoría específica SST — enfocada en módulos de seguridad laboral y protocolo de emergencias',
 'ISO 45001:2018 cláusulas 6.1, 8.1, 8.2, 9.1',
 'ACHS — Organismo Administrador',
 'Operaciones, Mantenimiento, Estacionamiento, Food Court',
 '2025-10-10', '2025-10-11',
 'Completada', 1, 3, 4,
 'Buen desempeño general en gestión de EPP y aplicación de protocolos MINSAL. NC menor detectada: 1 extintor sin revisión técnica en sector estacionamiento. Las observaciones refieren a señalética de emergencia desactualizada en 2 locales del segundo piso. Las oportunidades de mejora apuntan a integrar el sistema de reporte de casi-accidentes con el módulo digital.'),

('AUD-2026-01',
 'Interna', 'Todas',
 'Auditoría integrada de seguimiento — verificación de cierres de hallazgos 2025 y estado actual del SGI',
 'ISO 9001:2015, ISO 14001:2015, ISO 45001:2018',
 'Equipo auditor interno (2 auditores certificados)',
 'Todas las áreas — énfasis en areas con hallazgos del ciclo anterior',
 '2026-06-20', NULL,
 'Planificada', 0, 0, 0,
 NULL),

('AUD-2026-02',
 'Externa', '9001',
 'Auditoría de certificación ISO 9001:2015 — auditoría de etapa 2 por organismo certificador',
 'ISO 9001:2015 — todos los requisitos aplicables',
 'Bureau Veritas Chile S.A.',
 'Proceso de Gestión Comercial y Atención al Cliente',
 '2026-09-15', NULL,
 'Planificada', 0, 0, 0,
 NULL),

('AUD-2026-03',
 'Interna', '14001',
 'Auditoría ambiental semestral — revisión de gestión de residuos, consumos y aspectos significativos',
 'ISO 14001:2015 cláusulas 6.1.2, 8.1, 9.1 · Normativa DGA y CONAF Región Antofagasta',
 'Asesor ambiental externo — Ing. Patricia Villalobos',
 'Sala de residuos, sala de máquinas, zonas verdes, estacionamiento',
 '2026-04-05', '2026-04-06',
 'Completada', 0, 2, 2,
 'Sin no conformidades. Mejora notable en tasa de reciclaje (24% vs 18% del período anterior). Observaciones: señalética de separación de residuos incompleta en un punto de acopio. Oportunidades: implementar medición de huella de carbono y optimizar horario de riego para reducir consumo hídrico en 15%.');

-- ── REVISIÓN POR LA DIRECCIÓN (Cláusula 9.3) ────────────────

INSERT INTO sgi_revision_direccion (
  codigo, fecha, participantes,
  entrada_desempeno_kpi, entrada_nc_capa, entrada_auditorias,
  entrada_partes_interesadas, entrada_riesgos, entrada_objetivos, entrada_recursos,
  salida_oportunidades, salida_cambios, salida_recursos,
  conclusion, proxima_revision
) VALUES

('RD-2025-01',
 '2025-12-10',
 'Gerente General, Jefe de Operaciones, Jefe de Seguridad, Jefe de Medio Ambiente, Encargada de Calidad, Representante CPHS',
 'KPIs generales: Ocupación locales 91% (meta 95% - bajo meta). Satisfacción visitantes 4.1/5.0 (cumple). Tiempo respuesta reclamos 52 hrs (sobre meta de 48 hrs). Disponibilidad instalaciones 98.7% (cumple). Tasa reciclaje 18% (bajo meta 30%). Tasa accidentabilidad 0% (cumple). Reclamos SERNAC 0 (cumple).',
 'Se gestionaron 6 NC durante el período. 5 cerradas eficazmente, 1 en proceso (relacionada con calibración equipos). Todas las NC tuvieron causa raíz identificada y acción correctiva implementada dentro de plazo.',
 'Auditorías internas 2025: AUD-2025-01 (integrada) y AUD-2025-02 (SST). Total: 3 NC menores, 8 observaciones, 7 oportunidades. Cierre de hallazgos: 100% en plazo. Sin reincidencias.',
 'Municipalidad Calama reiteró inquietudes por generación de residuos sólidos en eventos especiales. SERNAC sin reclamos formales. Comunidad Lickan Antay valoró participación en Festival Atacameño. Codelco indicó interés en acuerdos de compra de energía renovable.',
 'Principales riesgos vigentes: escasez hídrica (DGA), saturación zona PM10 Calama, contingencias sísmicas, riesgo de pérdida de locatarios ancla. Riesgos nuevos: cambio normativa laboral (40 hrs semanales), aumento tarifas eléctricas.',
 'Objetivo tasa ocupación: requiere plan de captación de nuevos locatarios. Objetivo tasa reciclaje: requiere inversión en equipamiento y capacitación. Objetivo EPP: 85% cumplimiento, requiere aceleración del proceso de certificación.',
 'Recursos humanos: contratación de 1 profesional SST adicional para período 2026. Recursos materiales: presupuesto aprobado para reposición de EPP críticos ($8M CLP). Inversión en sistema de separación de residuos ($12M CLP) aprobada para Q1 2026.',
 'Oportunidades: optimizar integración de KPIs entre los 3 sistemas; implementar módulo digital de reporte de casi-accidentes; fortalecer comunicación SGI a locatarios.',
 'Cambios aprobados: actualizar procedimiento de gestión de residuos (nueva categoría orgánicos); revisar alcance de auditorías internas para incluir área food court; actualizar aspectos ambientales post-ampliación.',
 '$20M CLP aprobados para Q1 2026: $12M sistema separación residuos, $8M reposición EPP críticos. Contratación: 1 profesional SST (inicio marzo 2026).',
 'El SGI demuestra madurez inicial satisfactoria. Las brechas identificadas son abordables con los recursos aprobados. La integración de las tres normas aporta valor real al reducir duplicidades. Se proyecta certificación ISO 9001 para septiembre 2026.',
 '2026-06-15'),

('RD-2026-01',
 '2026-06-15',
 'Gerente General, Jefe de Operaciones, Jefe de Seguridad, Jefe de Medio Ambiente, Encargada de Calidad, Representante CPHS, Asesor Legal',
 'KPIs 1er semestre 2026: Ocupación locales 88% (tendencia mejora). Satisfacción 4.2/5.0 (cumple). Tiempo respuesta reclamos 43 hrs (cumple meta 48 hrs). Disponibilidad instalaciones 99.1% (cumple). Tasa reciclaje 24% (tendencia positiva, aún bajo meta 30%). Tasa accidentabilidad 0% (cumple). NC cerradas en plazo 93% (cumple meta 90%).',
 '8 NC registradas primer semestre: 5 cerradas eficazmente (Eficaz), 2 en proceso (con CAPA activo), 1 vencida (pendiente análisis causa raíz). Tasa de cierre 87.5%. Principal origen: auto-detección y auditorías internas.',
 'AUD-2026-03 (ambiental): 0 NC, 2 observaciones, 2 oportunidades — resultado positivo. AUD-2026-01 pendiente de ejecución (jun-2026). AUD-2026-02 certificación ISO 9001 programada sep-2026. Organismo certificador confirmado: Bureau Veritas Chile.',
 'SERNAC: consulta colectiva por horarios de atención en temporada alta (gestionada). DGA: nueva restricción uso agua para riego — impacto en zonas verdes. Seremi Salud: visita programada protocolo UV para personal externo (contratistas). Locatarios: alta valoración del sistema de gestión integrado según encuesta anual.',
 'Nuevo riesgo identificado: cambio en normativa de emisiones para generadores de respaldo (DS 138). Riesgo ambiental: secuencia de alta temperatura Calama (récord 38°C en abril 2026) — stress hídrico adicional. SST: fatiga térmica identificada como riesgo emergente para personal de operaciones exteriores.',
 'Meta tasa reciclaje: en trayectoria (+6 puntos en 6 meses). Meta ocupación: acuerdo firmado con nueva cadena de fast food (3 locales, estimado Q3 2026). Objetivos SST: 6/7 en progreso o completados.',
 '$8M CLP aprobados: $5M campaña comunicación ambiental con locatarios, $3M implementación techos fríos zona carga y descarga. Contratación: 1 analista ambiental media jornada (jul-dic 2026).',
 'Oportunidades 2do semestre: medir huella de carbono; programa de proveedores sostenibles con locatarios; automatización reporte mensual KPIs SGI; ampliar puntos de reciclaje.',
 'Cambios aprobados: actualizar política ambiental (economía circular); revisar criterios evaluación contratistas (criterio ambiental); ampliar alcance auditoría integrada al food court.',
 'Presupuesto 2do semestre: $4M para señalética ambiental y difusión; $2M para capacitación en sostenibilidad a locatarios. Mantener dotación actual hasta diciembre 2026.',
 'El SGI está madurando de forma consistente. La integración de las tres normas reduce costos operativos de gestión en un 35% respecto a sistemas independientes. La organización se encuentra en condiciones óptimas para la auditoría de certificación ISO 9001 en septiembre 2026.',
 '2026-12-10');
