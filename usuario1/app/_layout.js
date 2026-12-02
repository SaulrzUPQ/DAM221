import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Stack } from "expo-router";
import { initDatabase } from "../database/database";

export default function RootLayout() {
    const [listo, setListo] = useState(false);

    // Crea la BD y las tablas una sola vez al abrir la app
    useEffect(() => {
        initDatabase()
            .then(() => setListo(true))
            .catch((e) => console.error("Error al iniciar la BD:", e));
    }, []);

    if (!listo) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <Stack>
            <Stack.Screen name="(tabs)"
             options={{headerShown: false}} />
            <Stack.Screen name="detalle"
             options={{title: "Detalle de usuario"}} />
            <Stack.Screen name="actualiza"
             options={{title: "Actualizar usuario"}} />

        </Stack>
    )
}
