import { StyleSheet, Text, View } from 'react-native';
import { Tone, colors, font, radius, spacing, tones } from '../../theme';

export function scoreBand(score: number): { label: string; tone: Tone } {
  if (score >= 70) return { label: 'Nóng', tone: 'success' };
  if (score >= 40) return { label: 'Ấm', tone: 'warning' };
  return { label: 'Lạnh', tone: 'info' };
}
const clamp = (n: number) => Math.max(0, Math.min(100, n));

/* ---------- ScoreBar ---------- */
type BarProps = { value: number; showValue?: boolean; height?: number; tone?: Tone };

export function ScoreBar({ value, showValue, height = 6, tone }: BarProps) {
  const v = clamp(value);
  const fill = tones[tone ?? scoreBand(v).tone].fg;
  return (
    <View style={styles.barRow} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: v }}>
      <View style={[styles.track, { height, borderRadius: height / 2 }]}>
        <View style={{ width: `${v}%`, height, borderRadius: height / 2, backgroundColor: fill }} />
      </View>
      {showValue ? <Text style={styles.barValue}>{Math.round(v)}</Text> : null}
    </View>
  );
}

/* ---------- ScoreSummary ---------- */
type SummaryProps = {
  score: number;
  title?: string;
  breakdown?: { label: string; value: number }[]; // vd. Tương tác, Ngân sách, Thời điểm
};

export function ScoreSummary({ score, title = 'Điểm lead', breakdown }: SummaryProps) {
  const band = scoreBand(score);
  const t = tones[band.tone];
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.big}>
            {Math.round(clamp(score))}
            <Text style={styles.of}> / 100</Text>
          </Text>
        </View>
        <View style={[styles.band, { backgroundColor: t.bg, borderColor: t.border }]}>
          <Text style={{ color: t.fg, fontWeight: '700', fontSize: font.small }}>{band.label}</Text>
        </View>
      </View>
      <ScoreBar value={score} height={8} />
      {breakdown?.length ? (
        <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
          {breakdown.map((b) => (
            <View key={b.label}>
              <View style={styles.brLabelRow}>
                <Text style={styles.brLabel}>{b.label}</Text>
                <Text style={styles.brLabel}>{Math.round(b.value)}</Text>
              </View>
              <ScoreBar value={b.value} height={4} tone="primary" />
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  barRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  track: { flex: 1, backgroundColor: colors.line, overflow: 'hidden' },
  barValue: { fontSize: font.small, fontWeight: '700', color: colors.ink, minWidth: 22, textAlign: 'right' },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: spacing.lg },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.md },
  title: { fontSize: font.label, color: colors.inkSoft, fontWeight: '600' },
  big: { fontSize: 34, fontWeight: '800', color: colors.ink, marginTop: 2 },
  of: { fontSize: font.body, fontWeight: '500', color: colors.inkSoft },
  band: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: 4 },
  brLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  brLabel: { fontSize: font.small, color: colors.inkSoft },
});
