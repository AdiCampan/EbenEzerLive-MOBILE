import React from "react";
import { fireEvent } from "@testing-library/react-native";
import { LanguageSelector } from "../src/components/LanguageSelector";

import { renderWithI18n } from "../test/renderWithI18n";

const mockOnSelectLanguage = jest.fn();

describe("LanguageSelector", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("shows inactive banner when all languages are inactive", () => {
    const activeLangs = { es: false, en: false, ro: false };
    const { getByText } = renderWithI18n(
      <LanguageSelector activeLangs={activeLangs} onSelectLanguage={mockOnSelectLanguage} />
    );
    expect(getByText("Aún no hay idiomas disponibles")).toBeTruthy();
    expect(
      getByText(/La traducción solo está disponible durante la transmisión/)
    ).toBeTruthy();
  });

  it("shows hint when at least one language is active", () => {
    const activeLangs = { es: true, en: false, ro: false };
    const { getByText } = renderWithI18n(
      <LanguageSelector activeLangs={activeLangs} onSelectLanguage={mockOnSelectLanguage} />
    );
    expect(getByText(/Punto verde = en directo/)).toBeTruthy();
  });

  it("does not show inactive banner when any language is active", () => {
    const activeLangs = { es: true, en: false, ro: false };
    const { queryByText } = renderWithI18n(
      <LanguageSelector activeLangs={activeLangs} onSelectLanguage={mockOnSelectLanguage} />
    );
    expect(queryByText("Aún no hay idiomas disponibles")).toBeNull();
  });

  it("labels each band with live or not broadcasting (never by colour alone)", () => {
    const { getByText } = renderWithI18n(
      <LanguageSelector
        activeLangs={{ es: true, en: false, ro: false }}
        onSelectLanguage={mockOnSelectLanguage}
      />
    );
    expect(getByText("Español · En directo")).toBeTruthy();
    expect(getByText("Inglés · Sin emisión")).toBeTruthy();
  });

  it("selects only an active language", () => {
    const { getByLabelText } = renderWithI18n(
      <LanguageSelector
        activeLangs={{ es: true, en: false, ro: false }}
        onSelectLanguage={mockOnSelectLanguage}
      />
    );
    fireEvent.press(getByLabelText("Español, disponible"));
    fireEvent.press(getByLabelText("Inglés, no disponible"));
    expect(mockOnSelectLanguage).toHaveBeenCalledTimes(1);
    expect(mockOnSelectLanguage).toHaveBeenCalledWith("es");
  });

  it("renders all three language options", () => {
    const activeLangs = { es: false, en: false, ro: false };
    const { getByLabelText } = renderWithI18n(
      <LanguageSelector activeLangs={activeLangs} onSelectLanguage={mockOnSelectLanguage} />
    );
    expect(getByLabelText("Español, no disponible")).toBeTruthy();
    expect(getByLabelText("Inglés, no disponible")).toBeTruthy();
    expect(getByLabelText("Rumano, no disponible")).toBeTruthy();
  });

  it("shows one action button per language in its own language", () => {
    const { getByText } = renderWithI18n(
      <LanguageSelector
        activeLangs={{ es: true, en: true, ro: true }}
        onSelectLanguage={mockOnSelectLanguage}
      />
    );
    fireEvent.press(getByText("Ascultă în română"));
    expect(mockOnSelectLanguage).toHaveBeenCalledWith("ro");
    expect(getByText("Escuchar en español")).toBeTruthy();
    expect(getByText("Listen in English")).toBeTruthy();
  });
});
