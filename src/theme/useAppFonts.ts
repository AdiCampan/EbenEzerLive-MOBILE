import { useFonts } from "expo-font";
import { Alegreya_800ExtraBold, Alegreya_900Black } from "@expo-google-fonts/alegreya";
import {
  AtkinsonHyperlegibleNext_400Regular,
  AtkinsonHyperlegibleNext_600SemiBold,
  AtkinsonHyperlegibleNext_700Bold,
} from "@expo-google-fonts/atkinson-hyperlegible-next";

// Devuelve true cuando las fuentes están listas o han fallado (se usan las del sistema):
// la app nunca se queda bloqueada por una fuente.
export function useAppFonts(): boolean {
  const [loaded, error] = useFonts({
    Alegreya_800ExtraBold,
    Alegreya_900Black,
    AtkinsonHyperlegibleNext_400Regular,
    AtkinsonHyperlegibleNext_600SemiBold,
    AtkinsonHyperlegibleNext_700Bold,
  });
  return loaded || Boolean(error);
}
