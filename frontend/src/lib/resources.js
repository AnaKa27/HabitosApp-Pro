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

  // Gestión de usuarios (solo administrador). No es un catálogo: "sistema: true"
  // lo deja fuera del área de trabajo (RESOURCE_LIST), que solo cuenta catálogos.
  //  - form: "create" -> el campo solo aparece al crear (la clave no se edita).
  //  - patchPath: al EDITAR, el campo no viaja en el PUT sino en PATCH {apiPath}/{id}/{patchPath}.
  //  - lockOnSelf: se bloquea cuando el administrador edita su propia cuenta.
  //  - noSelfDelete: el administrador no puede eliminar su propia cuenta.
  usuarios: {
    key: "usuarios",
    path: "/usuarios",
    apiPath: "/usuarios",
    singular: "usuario",
    plural: "Usuarios",
    gender: "m",
    sistema: true,
    noSelfDelete: true,
    description: "Cuentas de acceso al sistema y su rol. Solo el administrador las gestiona.",
    icon: "users",
    fields: [
      { name: "nombre", label: "Nombre", type: "text", required: true, maxLength: 100, list: true, form: "both", placeholder: "Nombre completo" },
      { name: "email", label: "Correo electrónico", type: "email", required: true, maxLength: 150, list: true, form: "both", placeholder: "usuario@correo.com" },
      { name: "password", label: "Contraseña", type: "password", required: true, minLength: 8, maxLength: 72, form: "create", help: "Mínimo 8 caracteres. Solo se define al crear la cuenta." },
      {
        name: "rol", label: "Rol", type: "select", required: true, default: "usuario", list: true, form: "both",
        patchPath: "rol", lockOnSelf: true, lockHelp: "No puede cambiar su propio rol.",
        tones: { administrador: "sky", nutricionista: "green", entrenador: "amber", usuario: "slate" },
        options: [
          { value: "administrador", label: "Administrador" },
          { value: "nutricionista", label: "Nutricionista" },
          { value: "entrenador", label: "Entrenador" },
          { value: "usuario", label: "Usuario" },
        ],
      },
      { name: "activo", label: "Estado", type: "boolean", default: true, list: true, form: "edit", lockOnSelf: true, lockHelp: "No puede desactivar su propia cuenta.", trueLabel: "Activo", falseLabel: "Inactivo" },
      { name: "created_at", label: "Fecha de creación", type: "datetime", form: false },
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

// Catálogos del área de trabajo (excluye módulos de sistema como usuarios).
export const RESOURCE_LIST = Object.values(RESOURCES).filter((r) => !r.sistema);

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
