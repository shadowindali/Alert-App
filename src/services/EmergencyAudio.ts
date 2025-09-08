import { NativeModules } from "react-native";

interface EmergencyAudioInterface {
  playEmergencySound(): Promise<string>;
  stopEmergencySound(): Promise<string>;
}

const EmergencyAudio: EmergencyAudioInterface = NativeModules.EmergencyAudio;

export default EmergencyAudio;
