import React from "react";
import { fireEvent } from "@testing-library/react-native";
import { LiveStreamPlayer } from "../src/components/LiveStreamPlayer";

import { renderWithI18n } from "../test/renderWithI18n";

const mockStopListening = jest.fn();
const mockToggleSpeaker = jest.fn();
const mockEmergencyAudioReset = jest.fn();

const defaultProps = {
  remoteStream: null,
  stopListening: mockStopListening,
  speakerOn: false,
  toggleSpeaker: mockToggleSpeaker,
  emergencyAudioReset: mockEmergencyAudioReset,
};

describe("LiveStreamPlayer", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders stop button", () => {
    const { getByText } = renderWithI18n(<LiveStreamPlayer {...defaultProps} />);
    expect(getByText("Detener")).toBeTruthy();
  });

  it("shows the live status with the language when listening", () => {
    const { getByText } = renderWithI18n(<LiveStreamPlayer {...defaultProps} language="es" />);
    expect(getByText("Español · En directo")).toBeTruthy();
    expect(getByText("Altavoz")).toBeTruthy();
  });

  it("calls stopListening when pressing stop", () => {
    const { getByText } = renderWithI18n(<LiveStreamPlayer {...defaultProps} />);
    fireEvent.press(getByText("Detener"));
    expect(mockStopListening).toHaveBeenCalledTimes(1);
  });

  it("shows reconnecting label when isReconnecting is true", () => {
    const { getByText } = renderWithI18n(
      <LiveStreamPlayer {...defaultProps} isReconnecting />
    );
    expect(getByText("Reconectando…")).toBeTruthy();
  });
});
