// Configuración de los cuatro módulos (tablas) del sistema.
// Cada recurso describe sus campos una sola vez; de esa descripción salen la
// tabla del listado, el formulario de creación/edición y la vista de detalle.
//
// Tipos de campo: text, textarea, number, color, boolean, select, datetime.
//  - form: "both" (crear y editar), "edit" (solo editar) o false (no se edita).
//  - list: true si se muestra como columna en la tabla del listado.
//  - required: campo NOT NULL; nullable: campo opcional que se puede dejar vacío (NULL).
//  - min / max: límites del tipo NUMERIC de la base de datos.
//  - lookup: el valor es una llave foránea; se muestra el nombre del registro
//            relacionado y en el formulario se elige de una lista.

export const RESOURCES = {
  "categorias-habito": {
    key: "categorias-habito",
    path: "/categorias-habito",
    apiPath: "/categorias-habito",
    singular: "categoría",
    plural: "Categorías de hábito",
    gender: "f",
    description: "Agrupan los hábitos por tema: salud, nutrición, fitness…",
    icon: "tag",
    fields: [
      { name: "nombre", label: "Nombre", type: "text", required: true, maxLength: 50, list: true, form: "both", placeholder: "Ej. Salud general" },
      { name: "descripcion", label: "Descripción", type: "text", nullable: true, maxLength: 255, list: true, form: "both", placeholder: "Describa brevemente la categoría" },
      { name: "color_hex", label: "Color", type: "color", default: "#4CAF50", list: true, form: "both" },
    ],
  },

  habitos: {
    key: "habitos",
    path: "/habitos",
    apiPath: "/habitos",
    singular: "hábito",
    plural: "Hábitos",
    gender: "m",
    description: "Catálogo de hábitos saludables con su meta diaria sugerida.",
    icon: "habit",
    fields: [
      { name: "nombre", label: "Nombre", type: "text", required: true, maxLength: 100, list: true, form: "both", placeholder: "Ej. Beber agua" },
      {
        name: "categoria_id", label: "Categoría", type: "select", required: true, list: true, form: "both",
        lookup: { resource: "categorias-habito", labelKey: "nombre" },
        help: "El hábito debe pertenecer a una categoría existente.",
      },
      { name: "unidad_medida", label: "Unidad de medida", type: "text", required: true, maxLength: 20, default: "veces", list: true, form: "both", placeholder: "vasos, minutos, pasos…" },
      { name: "meta_diaria_sugerida", label: "Meta diaria sugerida", type: "number", required: true, min: 0, minExclusive: true, max: 999999.99, default: "1", list: true, form: "both", help: "Debe ser un número mayor que 0." },
      { name: "descripcion", label: "Descripción", type: "textarea", nullable: true, form: "both", placeholder: "Describa el hábito" },
      { name: "es_predefinido", label: "Hábito predefinido del sistema", type: "boolean", default: false, form: "both", trueLabel: "Sí", falseLabel: "No" },
      { name: "activo", label: "Activo", type: "boolean", default: true, list: true, form: "edit", trueLabel: "Activo", falseLabel: "Inactivo" },
      { name: "created_at", label: "Fecha de creación", type: "datetime", form: false },
    ],
  },

  ejercicios: {
    key: "ejercicios",
    path: "/ejercicios",
    apiPath: "/ejercicios",
    singular: "ejercicio",
    plural: "Ejercicios",
    gender: "m",
    description: "Biblioteca de ejercicios por grupo muscular y nivel.",
    icon: "bolt",
    fields: [
      { name: "nombre", label: "Nombre", type: "text", required: true, maxLength: 100, list: true, form: "both", placeholder: "Ej. Sentadilla" },
      { name: "grupo_muscular", label: "Grupo muscular", type: "text", required: true, maxLength: 40, list: true, form: "both", placeholder: "Piernas, Pecho, Core…" },
      {
        name: "nivel", label: "Nivel", type: "select", default: "principiante", list: true, form: "both",
        options: [
          { value: "principiante", label: "Principiante" },
          { value: "intermedio", label: "Intermedio" },
          { value: "avanzado", label: "Avanzado" },
        ],
      },
      { name: "calorias_por_minuto", label: "Calorías por minuto", type: "number", nullable: true, min: 0, minExclusive: true, max: 999.99, list: true, form: "both", help: "Opcional. Debe ser mayor que 0." },
      { name: "descripcion", label: "Descripción", type: "textarea", nullable: true, form: "both", placeholder: "Explique cómo se realiza el ejercicio" },
      { name: "activo", label: "Activo", type: "boolean", default: true, list: true, form: "edit", trueLabel: "Activo", falseLabel: "Inactivo" },
    ],
  },

  alimentos: {
    key: "alimentos",
    path: "/alimentos",
    apiPath: "/alimentos",
    singular: "alimento",
    plural: "Alimentos",
    gender: "m",
    description: "Alimentos con su aporte nutricional por cada 100 g.",
    icon: "food",
    fields: [
      { name: "nombre", label: "Nombre", type: "text", required: true, maxLength: 100, list: true, form: "both", placeholder: "Ej. Banano" },
      { name: "grupo", label: "Grupo", type: "text", required: true, maxLength: 40, list: true, form: "both", placeholder: "Frutas, Cereales, Proteínas…" },
      { name: "calorias_100g", label: "Calorías (100 g)", type: "number", min: 0, max: 9999.99, required: true, list: true, form: "both" },
      { name: "proteinas_100g", label: "Proteínas (100 g)", type: "number", required: true, min: 0, max: 9999.99, default: "0", list: true, form: "both", suffix: "g" },
      { name: "carbohidratos_100g", label: "Carbohidratos (100 g)", type: "number", required: true, min: 0, max: 9999.99, default: "0", list: true, form: "both", suffix: "g" },
      { name: "grasas_100g", label: "Grasas (100 g)", type: "number", required: true, min: 0, max: 9999.99, default: "0", list: true, form: "both", suffix: "g" },
      { name: "activo", label: "Activo", type: "boolean", default: true, list: true, form: "edit", trueLabel: "Activo", falseLabel: "Inactivo" },
    ],
  },
};

export const RESOURCE_LIST = Object.values(RESOURCES);

// Frases según el género del sustantivo ("el hábito" / "la categoría").
export function words(resource) {
  const f = resource.gender === "f";
  return {
    art: f ? "la" : "el",
    una: f ? "una" : "un",
    nuevo: f ? "Nueva" : "Nuevo",
    creado: f ? "creada" : "creado",
    actualizado: f ? "actualizada" : "actualizado",
    eliminado: f ? "eliminada" : "eliminado",
    ningun: f ? "ninguna" : "ningún",
  };
}
