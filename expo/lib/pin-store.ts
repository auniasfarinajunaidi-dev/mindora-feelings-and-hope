import * as SecureStore from "expo-secure-store";

const KEY = "mindora.pin";

export async function readPin(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(KEY);
  } catch {
    return null;
  }
}

export async function writePin(pin: string | null): Promise<void> {
  if (pin === null) await SecureStore.deleteItemAsync(KEY);
  else await SecureStore.setItemAsync(KEY, pin);
}
