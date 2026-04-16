import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  BannerAd,
  BannerAdSize,
  InterstitialAd,
  AdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';

// ─── Ad Unit IDs ───
// Using test IDs for development. Replace with your real AdMob IDs before publishing.
const BANNER_AD_UNIT = __DEV__ ? TestIds.BANNER : 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX';
const INTERSTITIAL_AD_UNIT = __DEV__ ? TestIds.INTERSTITIAL : 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX';

// Load interstitial ad
const interstitial = InterstitialAd.createForAdRequest(INTERSTITIAL_AD_UNIT);

// ─── Color Palette ───
const COLORS = {
  bg: '#faf6f0',
  card: '#ffffff',
  cardBorder: '#e8dfd4',
  gold: '#b8860b',
  goldLight: '#8b6914',
  silver: '#7a7a7a',
  white: '#ffffff',
  textPrimary: '#2c1810',
  textSecondary: '#6b5744',
  textMuted: '#a89880',
  inputBg: '#f5efe6',
  inputBorder: '#e0d5c7',
  gst: '#c75000',
};

// ─── Metal Toggle ───
const MetalToggle = ({ metal, onToggle }) => (
  <View style={styles.metalToggleContainer}>
    <TouchableOpacity
      style={[
        styles.metalButton,
        metal === 'gold' && { backgroundColor: COLORS.gold, borderColor: COLORS.gold },
      ]}
      onPress={() => onToggle('gold')}
      activeOpacity={0.7}
    >
      <Text style={[styles.metalButtonText, metal === 'gold' && { color: '#ffffff', fontWeight: '700' }]}>
        🥇 Gold
      </Text>
    </TouchableOpacity>
    <TouchableOpacity
      style={[
        styles.metalButton,
        metal === 'silver' && { backgroundColor: COLORS.silver, borderColor: COLORS.silver },
      ]}
      onPress={() => onToggle('silver')}
      activeOpacity={0.7}
    >
      <Text style={[styles.metalButtonText, metal === 'silver' && { color: '#ffffff', fontWeight: '700' }]}>
        🥈 Silver
      </Text>
    </TouchableOpacity>
  </View>
);

// ─── Input Field ───
const InputField = ({ label, value, onChangeText, placeholder, suffix }) => (
  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>{label}</Text>
    <View style={styles.inputWrapper}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        keyboardType="decimal-pad"
        returnKeyType="done"
      />
      {suffix && <Text style={styles.inputSuffix}>{suffix}</Text>}
    </View>
  </View>
);

// ─── Making Charge Type Toggle ───
const MakingToggle = ({ type, onToggle }) => (
  <View style={styles.makingToggleRow}>
    <TouchableOpacity
      style={[styles.makingOption, type === 'percent' && styles.makingOptionActive]}
      onPress={() => onToggle('percent')}
      activeOpacity={0.7}
    >
      <Text style={[styles.makingOptionText, type === 'percent' && styles.makingOptionTextActive]}>
        % Percentage
      </Text>
    </TouchableOpacity>
    <TouchableOpacity
      style={[styles.makingOption, type === 'pergram' && styles.makingOptionActive]}
      onPress={() => onToggle('pergram')}
      activeOpacity={0.7}
    >
      <Text style={[styles.makingOptionText, type === 'pergram' && styles.makingOptionTextActive]}>
        ₹ Per Gram
      </Text>
    </TouchableOpacity>
  </View>
);

// ─── Result Row ───
const ResultRow = ({ label, value, highlight, color }) => (
  <View style={[styles.resultRow, highlight && styles.resultRowHighlight]}>
    <Text style={[styles.resultLabel, highlight && { color: COLORS.textPrimary, fontWeight: '600' }]}>
      {label}
    </Text>
    <Text
      style={[
        styles.resultValue,
        highlight && { fontSize: 22, fontWeight: '800' },
        color && { color },
      ]}
    >
      {value}
    </Text>
  </View>
);

// ─── Format Number in Indian Style ───
const formatINR = (num) => {
  if (isNaN(num) || num === 0) return '₹ 0.00';
  const fixed = num.toFixed(2);
  const [intPart, decPart] = fixed.split('.');
  // Indian number formatting: last 3 digits, then groups of 2
  let result = '';
  const len = intPart.length;
  if (len <= 3) {
    result = intPart;
  } else {
    result = intPart.slice(-3);
    let remaining = intPart.slice(0, -3);
    while (remaining.length > 2) {
      result = remaining.slice(-2) + ',' + result;
      remaining = remaining.slice(0, -2);
    }
    if (remaining.length > 0) {
      result = remaining + ',' + result;
    }
  }
  return '₹ ' + result + '.' + decPart;
};

// ═══════════════════════════════════════
// PRICE CALCULATOR
// ═══════════════════════════════════════
const PriceCalculator = () => {
  const [metal, setMetal] = useState('gold');
  const [weight, setWeight] = useState('');
  const [rate, setRate] = useState('');
  const [makingType, setMakingType] = useState('percent');
  const [makingValue, setMakingValue] = useState('');
  const [otherCharges, setOtherCharges] = useState('');

  const calculate = useCallback(() => {
    const w = parseFloat(weight) || 0;
    const r = parseFloat(rate) || 0;
    const m = parseFloat(makingValue) || 0;
    const oc = parseFloat(otherCharges) || 0;

    const metalValue = w * r;
    let makingCharge = 0;

    if (makingType === 'percent') {
      makingCharge = (metalValue * m) / 100;
    } else {
      makingCharge = w * m;
    }

    const subtotal = metalValue + makingCharge + oc;
    const gst = (subtotal * 3) / 100;
    const total = subtotal + gst;

    return { metalValue, makingCharge, otherCharges: oc, subtotal, gst, total };
  }, [weight, rate, makingType, makingValue, otherCharges]);

  const result = calculate();
  const accentColor = metal === 'gold' ? COLORS.gold : COLORS.silver;

  const handleReset = () => {
    setWeight('');
    setRate('');
    setMakingValue('');
    setOtherCharges('');
  };

  return (
    <View>
      <MetalToggle metal={metal} onToggle={setMetal} />

      <InputField
        label="Net Weight"
        value={weight}
        onChangeText={setWeight}
        placeholder="Enter weight"
        suffix="grams"
      />

      <InputField
        label={`Today's ${metal === 'gold' ? 'Gold' : 'Silver'} Rate`}
        value={rate}
        onChangeText={setRate}
        placeholder="Enter rate per gram"
        suffix="₹/gram"
      />

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Making Charges</Text>
        <MakingToggle type={makingType} onToggle={setMakingType} />
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={makingValue}
            onChangeText={setMakingValue}
            placeholder={makingType === 'percent' ? 'Enter making %' : 'Enter ₹ per gram'}
            placeholderTextColor={COLORS.textMuted}
            keyboardType="decimal-pad"
            returnKeyType="done"
          />
          <Text style={styles.inputSuffix}>{makingType === 'percent' ? '%' : '₹/g'}</Text>
        </View>
      </View>

      <InputField
        label="Other Charges (Hallmark, Stone, Rhodium, etc.)"
        value={otherCharges}
        onChangeText={setOtherCharges}
        placeholder="Enter amount (if any)"
        suffix="₹"
      />

      {/* Results */}
      <View style={[styles.resultsCard, { borderColor: accentColor + '40' }]}>
        <Text style={[styles.resultsTitle, { color: accentColor }]}>Price Breakdown</Text>

        <ResultRow
          label={`${metal === 'gold' ? 'Gold' : 'Silver'} Value (${weight || 0}g × ₹${rate || 0})`}
          value={formatINR(result.metalValue)}
        />
        <ResultRow
          label={`Making Charges (${makingType === 'percent' ? (makingValue || 0) + '%' : '₹' + (makingValue || 0) + '/g'})`}
          value={formatINR(result.makingCharge)}
        />
        {result.otherCharges > 0 && (
          <ResultRow
            label="Other Charges"
            value={formatINR(result.otherCharges)}
          />
        )}

        <View style={styles.resultDivider} />

        <ResultRow label="Subtotal" value={formatINR(result.subtotal)} />
        <ResultRow
          label="GST @ 3%"
          value={formatINR(result.gst)}
          color={COLORS.gst}
        />

        <View style={styles.resultDivider} />

        <ResultRow
          label="Total Price"
          value={formatINR(result.total)}
          highlight
          color={accentColor}
        />
      </View>

      {/* Reset Button */}
      <TouchableOpacity style={styles.resetButton} onPress={handleReset} activeOpacity={0.7}>
        <Text style={styles.resetButtonText}>🔄 Reset</Text>
      </TouchableOpacity>
    </View>
  );
};

// ═══════════════════════════════════════
// EXCHANGE CALCULATOR
// ═══════════════════════════════════════
// ─── Purity Presets ───
const GOLD_PURITIES = [
  { label: '24K', value: 99.9 },
  { label: '22K', value: 91.6 },
  { label: '18K', value: 75.0 },
  { label: '14K', value: 58.5 },
];
const SILVER_PURITIES = [
  { label: '999', value: 99.9 },
  { label: '925', value: 92.5 },
  { label: '900', value: 90.0 },
  { label: '800', value: 80.0 },
];

const ExchangeCalculator = () => {
  const [metal, setMetal] = useState('gold');
  const [weight, setWeight] = useState('');
  const [rate, setRate] = useState('');
  const [purity, setPurity] = useState('');
  const [selectedPurity, setSelectedPurity] = useState(null);
  const [deductionType, setDeductionType] = useState('percent');
  const [deductionValue, setDeductionValue] = useState('');

  const purities = metal === 'gold' ? GOLD_PURITIES : SILVER_PURITIES;

  const handlePurityPreset = (preset) => {
    setSelectedPurity(preset.label);
    setPurity(String(preset.value));
  };

  const handleMetalToggle = (m) => {
    setMetal(m);
    setPurity('');
    setSelectedPurity(null);
  };

  const calculate = useCallback(() => {
    const w = parseFloat(weight) || 0;
    const r = parseFloat(rate) || 0;
    const p = parseFloat(purity) || 100;
    const d = parseFloat(deductionValue) || 0;

    const grossValue = w * r;
    const purityFactor = p / 100;
    const pureValue = grossValue * purityFactor;

    let deductionAmount = 0;
    if (deductionType === 'percent') {
      deductionAmount = (pureValue * d) / 100;
    } else {
      // flat ₹ deduction
      deductionAmount = d;
    }

    const exchangeValue = pureValue - deductionAmount;

    return { grossValue, purityPercent: p, pureValue, deductionAmount, exchangeValue };
  }, [weight, rate, purity, deductionType, deductionValue]);

  const result = calculate();
  const accentColor = metal === 'gold' ? COLORS.gold : COLORS.silver;

  const handleReset = () => {
    setWeight('');
    setRate('');
    setPurity('');
    setSelectedPurity(null);
    setDeductionValue('');
  };

  return (
    <View>
      <MetalToggle metal={metal} onToggle={handleMetalToggle} />

      <InputField
        label="Net Weight of Old Jewellery"
        value={weight}
        onChangeText={setWeight}
        placeholder="Enter weight"
        suffix="grams"
      />

      <InputField
        label={`Today's ${metal === 'gold' ? 'Gold' : 'Silver'} Rate`}
        value={rate}
        onChangeText={setRate}
        placeholder="Enter rate per gram"
        suffix="₹/gram"
      />

      {/* Purity Section */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Purity</Text>
        <View style={styles.purityPresetsRow}>
          {purities.map((p) => (
            <TouchableOpacity
              key={p.label}
              style={[
                styles.purityPreset,
                selectedPurity === p.label && { backgroundColor: accentColor + '25', borderColor: accentColor },
              ]}
              onPress={() => handlePurityPreset(p)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.purityPresetText,
                  selectedPurity === p.label && { color: accentColor, fontWeight: '700' },
                ]}
              >
                {p.label}
              </Text>
              <Text
                style={[
                  styles.purityPresetSub,
                  selectedPurity === p.label && { color: accentColor },
                ]}
              >
                {p.value}%
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={purity}
            onChangeText={(val) => {
              setPurity(val);
              setSelectedPurity(null);
            }}
            placeholder="Or enter custom purity %"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="decimal-pad"
            returnKeyType="done"
          />
          <Text style={styles.inputSuffix}>%</Text>
        </View>
      </View>

      {/* Deduction Section */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Deduction</Text>
        <MakingToggle type={deductionType} onToggle={setDeductionType} />
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={deductionValue}
            onChangeText={setDeductionValue}
            placeholder={deductionType === 'percent' ? 'Enter deduction %' : 'Enter flat ₹ deduction'}
            placeholderTextColor={COLORS.textMuted}
            keyboardType="decimal-pad"
            returnKeyType="done"
          />
          <Text style={styles.inputSuffix}>{deductionType === 'percent' ? '%' : '₹'}</Text>
        </View>
      </View>

      {/* Results */}
      <View style={[styles.resultsCard, { borderColor: accentColor + '40' }]}>
        <Text style={[styles.resultsTitle, { color: accentColor }]}>Exchange Value</Text>

        <ResultRow
          label={`${metal === 'gold' ? 'Gold' : 'Silver'} Weight`}
          value={`${weight || 0} grams`}
        />
        <ResultRow
          label="Rate per Gram"
          value={`₹ ${rate || 0}`}
        />
        <ResultRow
          label="Gross Value"
          value={formatINR(result.grossValue)}
        />

        <View style={styles.resultDivider} />

        <ResultRow
          label={`Purity (${result.purityPercent}%)`}
          value={formatINR(result.pureValue)}
        />
        {result.deductionAmount > 0 && (
          <ResultRow
            label={`Deduction (${deductionType === 'percent' ? (deductionValue || 0) + '%' : '₹' + (deductionValue || 0)})`}
            value={`- ${formatINR(result.deductionAmount).replace('₹ ', '₹')}`}
            color="#ef4444"
          />
        )}

        <View style={styles.resultDivider} />

        <ResultRow
          label="Final Exchange Value"
          value={formatINR(Math.max(0, result.exchangeValue))}
          highlight
          color={accentColor}
        />
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoIcon}>💡</Text>
        <Text style={styles.infoText}>
          Exchange value = (Weight × Rate × Purity%) minus Deduction. No making charges or GST applied on exchange.
        </Text>
      </View>

      {/* Reset Button */}
      <TouchableOpacity style={styles.resetButton} onPress={handleReset} activeOpacity={0.7}>
        <Text style={styles.resetButtonText}>🔄 Reset</Text>
      </TouchableOpacity>
    </View>
  );
};

// ═══════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════
export default function App() {
  const [activeTab, setActiveTab] = useState('price');
  const [interstitialLoaded, setInterstitialLoaded] = useState(false);
  const tabSwitchCount = useRef(0);

  // Load interstitial ad
  useEffect(() => {
    const unsubscribeLoaded = interstitial.addAdEventListener(AdEventType.LOADED, () => {
      setInterstitialLoaded(true);
    });
    const unsubscribeClosed = interstitial.addAdEventListener(AdEventType.CLOSED, () => {
      setInterstitialLoaded(false);
      // Reload for next time
      interstitial.load();
    });

    interstitial.load();

    return () => {
      unsubscribeLoaded();
      unsubscribeClosed();
    };
  }, []);

  // Show interstitial every 3rd tab switch (not annoying)
  const handleTabSwitch = (tab) => {
    if (tab === activeTab) return;
    tabSwitchCount.current += 1;

    if (tabSwitchCount.current % 3 === 0 && interstitialLoaded) {
      interstitial.show();
    }

    setActiveTab(tab);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bg} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerIcon}>💎</Text>
            <Text style={styles.headerTitle}>Jewellery Calculator</Text>
            <Text style={styles.headerSubtitle}>Calculate jewellery prices instantly</Text>
          </View>

          {/* Tabs */}
          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[
                styles.tabButton,
                activeTab === 'price' && { backgroundColor: COLORS.gold, borderColor: COLORS.gold },
              ]}
              onPress={() => handleTabSwitch('price')}
              activeOpacity={0.7}
            >
              <Text style={[styles.tabText, activeTab === 'price' && styles.tabTextActive]}>
                💰 Price Calculator
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.tabButton,
                activeTab === 'exchange' && { backgroundColor: COLORS.silver, borderColor: COLORS.silver },
              ]}
              onPress={() => handleTabSwitch('exchange')}
              activeOpacity={0.7}
            >
              <Text style={[styles.tabText, activeTab === 'exchange' && styles.tabTextActive]}>
                🔄 Exchange Value
              </Text>
            </TouchableOpacity>
          </View>

          {/* Calculator Content */}
          <View style={styles.calculatorCard}>
            {activeTab === 'price' ? <PriceCalculator /> : <ExchangeCalculator />}
          </View>

          {/* Footer */}
          <Text style={styles.footer}>GST is fixed at 3% on jewellery as per government norms</Text>

          {/* Banner Ad */}
          <View style={styles.adContainer}>
            <BannerAd
              unitId={BANNER_AD_UNIT}
              size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
              requestOptions={{
                requestNonPersonalizedAdsOnly: true,
              }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ═══════════════════════════════════════
// STYLES
// ═══════════════════════════════════════
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 48 : 16,
    paddingBottom: 40,
  },

  // Header
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  headerIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.goldLight,
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },

  // Tabs
  tabContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.card,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },

  // Calculator Card
  calculatorCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },

  // Metal Toggle
  metalToggleContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  metalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.inputBg,
    alignItems: 'center',
  },
  metalButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },

  // Input Fields
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    paddingHorizontal: 16,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  inputSuffix: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
    marginLeft: 8,
  },

  // Making Toggle
  makingToggleRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  makingOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.inputBg,
    alignItems: 'center',
  },
  makingOptionActive: {
    backgroundColor: COLORS.gold + '20',
    borderColor: COLORS.gold,
  },
  makingOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  makingOptionTextActive: {
    color: COLORS.gold,
  },

  // Purity Presets
  purityPresetsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  purityPreset: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.inputBg,
    alignItems: 'center',
  },
  purityPresetText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  purityPresetSub: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
  },

  // Results
  resultsCard: {
    marginTop: 24,
    backgroundColor: COLORS.inputBg,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  resultRowHighlight: {
    backgroundColor: '#f0e8d8',
    marginHorizontal: -12,
    paddingHorizontal: 12,
    borderRadius: 10,
    paddingVertical: 14,
    marginTop: 4,
  },
  resultLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    flex: 1,
    marginRight: 10,
  },
  resultValue: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  resultDivider: {
    height: 1,
    backgroundColor: COLORS.cardBorder,
    marginVertical: 6,
  },

  // Info Card
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.inputBg,
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    gap: 10,
  },
  infoIcon: {
    fontSize: 18,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },

  // Reset Button
  resetButton: {
    marginTop: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.inputBg,
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },

  // Footer
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 20,
    paddingHorizontal: 20,
  },

  // Ad Container
  adContainer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
});
