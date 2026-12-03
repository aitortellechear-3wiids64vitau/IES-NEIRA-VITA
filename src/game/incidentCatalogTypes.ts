import type { FaultSeverity, SanctionType } from './types';

export type IncidentCategory =
  | 'Aulas y Exámenes'
  | 'Móviles y Tecnología'
  | 'Pasillos y Ascensor 20 Plantas'
  | 'Cafetería y Comedor'
  | 'Fútbol y Gran Estadio'
  | 'Baloncesto y Tenis'
  | 'Piscinas y Olímpica'
  | 'Gimnasio 10×'
  | 'Parque NeiraLand 7×'
  | 'Pista de Atletismo'
  | 'Mega Parking 7×'
  | 'Pabellón y Espectáculos'
  | 'Baños y Taquillas'
  | 'Laboratorio e Informática'
  | 'Biblioteca y Arte'
  | 'Faltas de Respeto y Convivencia'
  | 'Contrabando y Negocios'
  | 'Bromas y Retos Virales';

export interface BlueprintObject {
  /** Concise phrase for the incident title */
  short: string;
  /** Grammatical noun phrase appended after actionLead */
  label: string;
  /** Natural phrase woven into the student's confession */
  confessionBit: string;
}

export interface BlueprintMethod {
  /** Short parenthetical tag ensuring every title is unique */
  tag: string;
  /** Grammatical circumstantial clause appended after object.label */
  clause: string;
  /** Natural clause woven into the student's follow-up excuse */
  excuseBit: string;
  /** Optional severity escalation when this variant is notably worse */
  severityBump?: boolean;
}

export interface IncidentBlueprint {
  id: string;
  category: IncidentCategory;
  severity: FaultSeverity;
  sanction: SanctionType;
  /** Prefix of the title, followed by object.short and (method.tag) */
  titleBase: string;
  /** Verb phrase after "el alumno ", followed by object.label and method.clause */
  actionLead: string;
  /** Opening of student's confession before object.confessionBit */
  confessionPrefix: string;
  /** Closing of student's confession after object.confessionBit */
  confessionSuffix: string;
  /** Opening of student's excuse before method.excuseBit */
  excusePrefix: string;
  /** Closing of student's excuse after method.excuseBit */
  excuseSuffix: string;
  objects: readonly BlueprintObject[];
  methods: readonly BlueprintMethod[];
}

export interface ResolvedIncidentMotive {
  motiveIndex: number;
  blueprintId: string;
  category: IncidentCategory;
  title: string;
  action: string;
  confession: string;
  excuse: string;
  severity: FaultSeverity;
  sanction: SanctionType;
}

export function escalateSeverity(base: FaultSeverity): FaultSeverity {
  if (base === 'leve') return 'grave';
  return 'muy_grave';
}

export function escalateSanction(base: SanctionType): SanctionType {
  switch (base) {
    case 'aviso_verbal':
      return 'amonestacion_escrita';
    case 'amonestacion_escrita':
      return 'sin_recreo';
    case 'sin_recreo':
      return 'tareas_tarde';
    case 'tareas_tarde':
      return 'expulsion_1_dia';
    case 'expulsion_1_dia':
      return 'expulsion_3_dias';
    case 'expulsion_3_dias':
      return 'expulsion_3_dias';
  }
}

export function resolveBlueprintVariant(
  blueprint: IncidentBlueprint,
  objIdx: number,
  methIdx: number,
  motiveIndex: number,
): ResolvedIncidentMotive {
  const obj = blueprint.objects[objIdx];
  const meth = blueprint.methods[methIdx];
  const severity = meth.severityBump
    ? escalateSeverity(blueprint.severity)
    : blueprint.severity;
  const sanction = meth.severityBump
    ? escalateSanction(blueprint.sanction)
    : blueprint.sanction;

  return {
    motiveIndex,
    blueprintId: blueprint.id,
    category: blueprint.category,
    title: `${blueprint.titleBase} ${obj.short} (${meth.tag})`,
    action: `${blueprint.actionLead} ${obj.label} ${meth.clause}`,
    confession: `${blueprint.confessionPrefix}${obj.confessionBit}${blueprint.confessionSuffix}`,
    excuse: `${blueprint.excusePrefix}${meth.excuseBit}${blueprint.excuseSuffix}`,
    severity,
    sanction,
  };
}
