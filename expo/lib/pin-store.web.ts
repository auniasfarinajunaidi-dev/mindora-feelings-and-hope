import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "mindora.pin";

export async function readPin(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export async function writePin(pin: string | null): Promise<void> {
  if (pin === null) await AsyncStorage.removeItem(KEY);
  else await AsyncStorage.setItem(KEY, pin);
}
