import React from 'react';
import { View } from 'react-native';
import { spacing } from '../../theme';

type Props = { children: React.ReactNode; columns?: 2 | 3; gap?: number };

/** Chỉ lo bố cục lưới. Không biết gì về nghiệp vụ thống kê. */
export function MetricGrid({ children, columns = 2, gap = spacing.md }: Props) {
  const items = React.Children.toArray(children);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', margin: -gap / 2 }}>
      {items.map((child, i) => (
        <View key={i} style={{ width: `${100 / columns}%`, padding: gap / 2 }}>
          {child}
        </View>
      ))}
    </View>
  );
}
