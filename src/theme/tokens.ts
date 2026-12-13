// Tokens del rediseño "bordado": rojo estandarte, noche y lino.
// Dentro de la app todo es oscuro; el rojo es marca y los estados llevan siempre lámpara + texto.
export const colors = {
  red: "#BF1722",
  redOnDark: "#E5424C",
  night: "#170C0E",
  surface: "#26151A",
  surfaceLine: "#4A2F35",
  linen: "#F6F2EF",
  white: "#FFFFFF",
  live: "#46D989",
  amber: "#F5B335",
  mutedOnDark: "#B9A9AC",
} as const;

// Con fuentes personalizadas en React Native no se usa fontWeight: cada peso es una familia.
export const fonts = {
  display: "Alegreya_900Black",
  displayBold: "Alegreya_800ExtraBold",
  body: "AtkinsonHyperlegibleNext_400Regular",
  bodyMedium: "AtkinsonHyperlegibleNext_600SemiBold",
  bodyBold: "AtkinsonHyperlegibleNext_700Bold",
} as const;

// Curva única (ease-out) y duraciones de la propuesta aprobada.
export const motion = {
  press: 120,
  status: 240,
  screen: 220,
  sheet: 250,
} as const;
