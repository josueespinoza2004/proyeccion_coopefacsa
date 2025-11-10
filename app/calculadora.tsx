import React, { useState } from "react";
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import logo from "../assets/images/logo2.png";

type Row = {
  fecha: string;
  principal: string;
  mvalor: string;
  interes: string;
  seguro: string;
  cuota: string;
  saldo: string;
};

export default function Calculadora() {
  const [monto, setMonto] = useState("");
  const [tiempo, setTiempo] = useState("");
  const [interes, setInteres] = useState("");
  const [valor, setValor] = useState("");
  const [seguro, setSeguro] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [tipo, setTipo] = useState<"mensual" | "anual" | "trimestral" | "semestral">(
    "mensual"
  );
  // when switching tabs, reset inputs and results to avoid stale calculations
  function handleTipoChange(t: "mensual" | "anual" | "trimestral" | "semestral") {
    setTipo(t);
    setMonto("");
    setTiempo("");
    setInteres("");
    setValor("");
    setSeguro("");
    setRows([]);
    setErrorVisible(false);
  }
  const [errorVisible, setErrorVisible] = useState(false);
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const [refreshing, setRefreshing] = useState(false);

  function formatNumber(n: number) {
    return n.toFixed(2);
  }

  // format user-typed numbers with thousand separators (comma every 3 digits)
  // Rules:
  // - Comma (,) is treated as thousands separator and is inserted automatically every 3 digits.
  // - Dot (.) is treated as decimal separator. If user types a dot, up to 2 decimal digits are allowed.
  // This avoids the problem where deleting digits leaves a comma/decimal in the wrong place.
  function formatTypedNumber(input: string) {
    if (!input) return "";
    let s = String(input).trim();
    // keep digits and separators
    s = s.replace(/[^0-9.,]/g, '');

    const lastDot = s.lastIndexOf('.');
    // If there's a dot, treat everything after the last dot as decimal part
    let intDigits = '';
    let decDigits = '';
    const endsWithDecimal = /[.,]$/.test(s);
    if (lastDot >= 0) {
      intDigits = s.substring(0, lastDot).replace(/[^0-9]/g, '');
      decDigits = s.substring(lastDot + 1).replace(/[^0-9]/g, '');
      // limit decimals to 2 digits
      if (decDigits.length > 2) decDigits = decDigits.substring(0, 2);
      // if user just typed the decimal separator and no decimal digits yet, preserve the trailing dot
      if (decDigits.length === 0 && endsWithDecimal) {
        const withCommasTrailing = intDigits.replace(/\B(?=(\d{3})+(?!\d))/g, ',') || '';
        return withCommasTrailing + '.';
      }
    } else {
      // no dot: remove any commas the user might have typed and treat all as integer digits
      intDigits = s.replace(/[^0-9]/g, '') || '';
    }

    // remove leading zeros (keep single zero)
    intDigits = intDigits.replace(/^0+(?=\d)/, '');

    // insert commas every three digits from the right
    const withCommas = intDigits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

    if (decDigits.length > 0) {
      return withCommas + '.' + decDigits;
    }
    return withCommas;
  }

  // parse formatted string with commas as thousands and '.' as decimal into Number
  function parseFormattedNumber(s: string) {
    if (!s) return 0;
    const cleaned = String(s).replace(/,/g, '');
    const n = Number(cleaned);
    return isNaN(n) ? 0 : n;
  }

  function addMonths(date: Date, months: number) {
    const d = new Date(date);
    d.setMonth(d.getMonth() + months);
    return d;
  }

  function addYears(date: Date, years: number) {
    const d = new Date(date);
    d.setFullYear(d.getFullYear() + years);
    return d;
  }

  function formatDate(d: Date) {
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  }

  function calcular() {
    if (!monto || !tiempo || !interes || !valor || !seguro) {
      setErrorVisible(true);
      setTimeout(() => setErrorVisible(false), 2000);
      return;
    }

  const M = parseFormattedNumber(monto);
  const T = Number(tiempo);
  const I = parseFormattedNumber(interes);
  const V = parseFormattedNumber(valor);
  const S = parseFormattedNumber(seguro);

    let llenar: Row[] = [];
    let currentBalance = M;
    const amortConst = M / T;
    let currentDate = new Date();
    // set first payment period based on tipo
    if (tipo === "mensual") currentDate = addMonths(currentDate, 1);
    if (tipo === "anual") currentDate = addYears(currentDate, 1);
    if (tipo === "trimestral") currentDate = addMonths(currentDate, 3);
    if (tipo === "semestral") currentDate = addMonths(currentDate, 3);

    for (let i = 1; i <= T; i++) {
      let mvalor = 0;
      let pagoInteres = 0;
      let mseguro = 0;
      let cuota = 0;

      if (tipo === "mensual") {
        // mvalor and pagoInteres calculated on current balance BEFORE amortization
        mvalor = currentBalance * (V / 100) / 12;
        const montom = currentBalance / 1;
        pagoInteres = (montom + mvalor) * (I / 100);
        // subtract amortization to get new balance used for seguro
        currentBalance = currentBalance - amortConst;
        mseguro = (currentBalance / S) / 1000;
        cuota = amortConst + pagoInteres + mseguro + mvalor;
        // fecha corresponds to currentDate (do not advance yet)
      } else if (tipo === "anual") {
        mvalor = currentBalance * (V / 100);
        const montom = currentBalance / 10;
        pagoInteres = (montom + mvalor) * I;
        currentBalance = currentBalance - amortConst;
        mseguro = (currentBalance / S) / 100;
        cuota = amortConst + pagoInteres + mseguro + mvalor;
      } else if (tipo === "trimestral") {
        mvalor = currentBalance * (V / 10) / (T * 3);
        const montom = currentBalance / 1;
        pagoInteres = (montom + mvalor) * (I / 100) * 3;
        currentBalance = currentBalance - amortConst;
        mseguro = (currentBalance / S) / 1000 * 3;
        cuota = amortConst + pagoInteres + mseguro + mvalor;
      } else {
        // semestral
        mvalor = currentBalance * (V / 10) / (T * 6);
        const montom = currentBalance / 1;
        pagoInteres = (montom + mvalor) * (I / 100) * 6;
        currentBalance = currentBalance - amortConst;
        mseguro = (currentBalance / S) / 1000 * 6;
        cuota = amortConst + pagoInteres + mseguro + mvalor;
      }

      // push using currentDate (matches original which formats before incrementing)
      llenar.push({
        fecha: formatDate(currentDate),
        principal: formatNumber(amortConst),
        mvalor: formatNumber(mvalor),
        interes: formatNumber(pagoInteres),
        seguro: formatNumber(mseguro),
        cuota: formatNumber(cuota),
        saldo: formatNumber(Math.max(currentBalance, 0)),
      });

  // advance date for next iteration (match original JS: mensual +1 month, anual +1 year,
  // trimestral +3 months, semestral also +3 months as in the original files)
  if (tipo === "mensual") currentDate = addMonths(currentDate, 1);
  else if (tipo === "anual") currentDate = addYears(currentDate, 1);
  else if (tipo === "trimestral") currentDate = addMonths(currentDate, 3);
  else currentDate = addMonths(currentDate, 3);
    }

    setRows(llenar);
  }

  // pull-to-refresh handler: reset form and results
  function onRefresh() {
    setRefreshing(true);
    // small delay to show the spinner
    setTimeout(() => {
      setMonto("");
      setTiempo("");
      setInteres("");
      setValor("");
      setSeguro("");
      setRows([]);
      setRefreshing(false);
    }, 500);
  }

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.header}>
        <View style={styles.headerContent}>
          <Image source={logo} style={styles.logo} resizeMode="contain" />
          <Text style={styles.headerText}>COOPEFACSA R.L</Text>
        </View>
      </SafeAreaView>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={{ padding: 16, paddingTop: 12, paddingBottom: 120 }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#4EAE39"]} />}
        >

      <View style={styles.tabRow}>
        {(["mensual", "anual", "trimestral", "semestral"] as const).map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, tipo === t && styles.tabActive]}
            onPress={() => handleTipoChange(t)}
          >
            <Text style={[styles.tabText, tipo === t && styles.tabTextActive]}>
              {t === "mensual" ? "Mensual" : t === "anual" ? "Anual" : t === "trimestral" ? "Trimestral" : "Semestral"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

  {/* layout changes based on orientation: portrait -> column (form above, table below). landscape -> row */}
  <View style={[styles.formRow, isLandscape ? styles.landscape : styles.portrait]}>
        <View style={styles.formCol}>
          <Text style={styles.label}>Monto a desembolsar</Text>
          <TextInput keyboardType="numeric" style={styles.input} value={monto} onChangeText={(t) => setMonto(formatTypedNumber(t))} placeholder="Ingrese el monto" />
          <Text style={styles.label}>Plazo en meses</Text>
          <TextInput keyboardType="numeric" style={styles.input} value={tiempo} onChangeText={setTiempo} placeholder="Ingrese plazo en meses" />
          <Text style={styles.label}>Tasa de interés Corriente</Text>
          <TextInput keyboardType="numeric" style={styles.input} value={interes} onChangeText={(t) => setInteres(formatTypedNumber(t))} placeholder="Interés" />
          <Text style={styles.label}>Mantenimiento de Valor</Text>
          <TextInput keyboardType="numeric" style={styles.input} value={valor} onChangeText={(t) => setValor(formatTypedNumber(t))} placeholder="M.Valor" />
          <Text style={styles.label}>Seguro</Text>
          <TextInput keyboardType="numeric" style={styles.input} value={seguro} onChangeText={(t) => setSeguro(formatTypedNumber(t))} placeholder="Seguro" />

          {errorVisible && <Text style={styles.error}>Debes llenar todos los campos!</Text>}

          <TouchableOpacity style={styles.calcButton} onPress={calcular}>
            <Text style={styles.calcButtonText}>Calcular</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tableCol}>
          {/* horizontal scroll so the table can be scrolled sideways on small screens */}
          <ScrollView horizontal={true} contentContainerStyle={{ paddingRight: 20 }}>
            <View style={styles.tableInner}>
              <View style={styles.tableHeaderRow}>
                <Text style={styles.th}>Fecha</Text>
                <Text style={styles.th}>Principal</Text>
                <Text style={styles.th}>M.Valor</Text>
                <Text style={styles.th}>Interés</Text>
                <Text style={styles.th}>Seguro</Text>
                <Text style={styles.th}>Cuota</Text>
                <Text style={styles.th}>Saldo</Text>
              </View>

              <FlatList
                data={rows}
                keyExtractor={(item, idx) => item.fecha + idx}
                renderItem={({ item }) => (
                  <View style={styles.row}>
                    <Text style={styles.td}>{item.fecha}</Text>
                    <Text style={styles.td}>{item.principal}</Text>
                    <Text style={styles.td}>{item.mvalor}</Text>
                    <Text style={styles.td}>{item.interes}</Text>
                    <Text style={styles.td}>{item.seguro}</Text>
                    <Text style={styles.td}>{item.cuota}</Text>
                    <Text style={styles.td}>{item.saldo}</Text>
                  </View>
                )}
              />
            </View>
          </ScrollView>
        </View>
      </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff" },
  container: { flex: 1 },
  // header adjusted: text slightly lower and aligned to the left
  header: { height: 80, backgroundColor: "#4EAE39", justifyContent: "flex-start", alignItems: "flex-start", width: '100%', paddingLeft: 18, paddingTop: 10 },
  headerText: { color: "white", fontSize: 18, fontWeight: "700", marginLeft: 2 },
  headerContent: { flexDirection: "row", alignItems: "center", justifyContent: "center", height: '100%' },
  logo: { width: 36, height: 36, marginRight: 10, marginLeft: 2 },
  tabRow: { flexDirection: "row", justifyContent: "space-around", marginVertical: 12 },
  tab: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, backgroundColor: "#f0f0f0" },
  tabActive: { backgroundColor: "#0b79d0" },
  tabText: { color: "#666", fontWeight: "600" },
  tabTextActive: { color: "white" },
  formRow: { flexDirection: "row" },
  portrait: { flexDirection: "column" },
  landscape: { flexDirection: "row" },
  formCol: { flex: 1, padding: 8, marginRight: 12 },
  tableCol: { flex: 1.2, padding: 8, maxHeight: 500 },
  tableInner: { minWidth: 630 },
  label: { marginTop: 8, marginBottom: 4, color: "#333" },
  input: { borderWidth: 1, borderColor: "#ddd", padding: 8, borderRadius: 6 },
  calcButton: { marginTop: 12, backgroundColor: "#1e7a3a", padding: 12, borderRadius: 6, alignItems: "center" },
  calcButtonText: { color: "white", fontWeight: "700" },
  error: { color: "#a94442", marginTop: 8 },
  tableHeaderRow: { flexDirection: "row", flexWrap: "wrap", borderBottomWidth: 1, borderColor: "#ddd", paddingBottom: 6 },
  th: { width: 90, fontWeight: "700", fontSize: 12 },
  row: { flexDirection: "row", flexWrap: "wrap", paddingVertical: 6, borderBottomWidth: 1, borderColor: "#f0f0f0" },
  td: { width: 90, fontSize: 12 },
});
