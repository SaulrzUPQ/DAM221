import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, usePathname } from 'expo-router';
import { colors } from './theme';

export function Screen({ children }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      {children}
    </SafeAreaView>
  );
}

export function Header({ title, admin }) {
  const router = useRouter();
  const pathname = usePathname();
  const esPrincipal = pathname === '/Inicio' || pathname === '/PanelAdmin';

  return (
    <View
      style={{
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        backgroundColor: colors.cardDark,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
        {!esPrincipal && router.canGoBack() && (
          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              paddingVertical: 5,
              paddingHorizontal: 10,
              borderRadius: 6,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Text style={{ color: colors.textWhite, fontSize: 12 }}>Volver</Text>
          </TouchableOpacity>
        )}
        <Text numberOfLines={1} style={{ color: colors.textWhite, fontSize: 17, fontWeight: 'bold', flex: 1 }}>
          {title}
        </Text>
      </View>

      {!admin && pathname !== '/CrearCuenta' && (
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {pathname !== '/Solicitudes' && (
            <TouchableOpacity
              onPress={() => router.push('/Solicitudes')}
              style={{ paddingVertical: 5, paddingHorizontal: 8, borderRadius: 6, backgroundColor: colors.card }}
            >
              <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '600' }}>Solicitudes</Text>
            </TouchableOpacity>
          )}
          {pathname !== '/Perfil' && (
            <TouchableOpacity
              onPress={() => router.push('/Perfil')}
              style={{ paddingVertical: 5, paddingHorizontal: 8, borderRadius: 6, backgroundColor: colors.card }}
            >
              <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '600' }}>Perfil</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

export function Body({ children }) {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36 }}>
      {children}
    </ScrollView>
  );
}

export function Card({ children, dark, style }) {
  return (
    <View
      style={[
        {
          backgroundColor: dark ? colors.cardDark : colors.card,
          borderRadius: 10,
          padding: 14,
          marginBottom: 10,
          borderWidth: 1,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function T({ children, color, style }) {
  return (
    <Text style={[{ color: color || colors.textWhite, fontSize: 15, fontWeight: '600' }, style]}>
      {children}
    </Text>
  );
}

export function M({ children, style }) {
  return (
    <Text style={[{ color: colors.textMuted, fontSize: 13, marginTop: 2 }, style]}>
      {children}
    </Text>
  );
}

export function Row({ children, style }) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, style]}>
      {children}
    </View>
  );
}

export function Btn({ label, onPress, kind = 'primary' }) {
  let bg = colors.primary;
  let textColor = '#0F172A';
  let borderColor = colors.primary;

  if (kind === 'ghost') {
    bg = 'transparent';
    textColor = colors.textWhite;
    borderColor = colors.border;
  } else if (kind === 'success') {
    bg = colors.success;
    borderColor = colors.success;
  } else if (kind === 'danger') {
    bg = colors.danger;
    textColor = colors.textWhite;
    borderColor = colors.danger;
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flex: 1,
        backgroundColor: bg,
        borderColor: borderColor,
        borderWidth: 1,
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 8,
        alignItems: 'center',
      }}
    >
      <Text style={{ color: textColor, fontWeight: 'bold', fontSize: 13 }}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Field({ label, style, ...props }) {
  return (
    <View style={{ marginTop: 12 }}>
      <Text style={{ color: colors.textMuted, fontSize: 12, marginBottom: 6 }}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.textMuted}
        style={[
          {
            backgroundColor: colors.card,
            color: colors.textWhite,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 10,
            fontSize: 14,
          },
          style,
        ]}
        {...props}
      />
    </View>
  );
}

export function Tabs({ items, active, onChange }) {
  return (
    <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.cardDark }}>
      {items.map((item) => {
        const seleccionado = item === active;
        return (
          <TouchableOpacity
            key={item}
            onPress={() => onChange(item)}
            style={{
              flex: 1,
              paddingVertical: 11,
              alignItems: 'center',
              borderBottomWidth: 2,
              borderBottomColor: seleccionado ? colors.primary : 'transparent',
            }}
          >
            <Text style={{ color: seleccionado ? colors.primary : colors.textMuted, fontWeight: '600', fontSize: 13 }}>
              {item}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export function Chips({ items, value, onChange }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {items.map((item) => {
        const seleccionado = item.k === value;
        return (
          <TouchableOpacity
            key={String(item.k)}
            onPress={() => onChange(item.k)}
            style={{
              paddingVertical: 6,
              paddingHorizontal: 12,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: seleccionado ? colors.primary : colors.border,
              backgroundColor: seleccionado ? colors.primary : colors.card,
            }}
          >
            <Text style={{ color: seleccionado ? '#0F172A' : colors.textWhite, fontSize: 12, fontWeight: '600' }}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export function Stat({ value, label, color }) {
  return (
    <Card style={{ width: '48%' }}>
      <Text style={{ color: color || colors.primary, fontSize: 22, fontWeight: 'bold' }}>{value}</Text>
      <M>{label}</M>
    </Card>
  );
}

export function Stars({ n }) {
  return (
    <Text style={{ color: colors.warning, fontWeight: 'bold', fontSize: 13 }}>
      {n} / 5
    </Text>
  );
}

export function Cargando({ title, admin }) {
  return (
    <Screen>
      <Header title={title} admin={admin} />
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <M style={{ marginTop: 10 }}>Cargando...</M>
      </View>
    </Screen>
  );
}
