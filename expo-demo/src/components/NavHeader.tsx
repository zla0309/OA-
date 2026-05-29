import React, { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function NavHeader({ 
  title, 
  actionIcon, 
  onActionPress,
  onRefresh
}: { 
  title: string, 
  actionIcon?: string,
  onActionPress?: () => void,
  onRefresh?: () => void
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const spinValue = useRef(new Animated.Value(0)).current;
  
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/workbench');
    }
  };

  const handleRefresh = () => {
    // Start animation
    spinValue.setValue(0);
    Animated.timing(spinValue, {
      toValue: 1,
      duration: 800,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start();
    
    if (onRefresh) {
      onRefresh();
    }
  };

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  return (
    <View style={[styles.header, { paddingTop: insets.top, height: 48 + insets.top }]}>
      <TouchableOpacity onPress={handleBack} style={styles.iconContainer} activeOpacity={0.7}>
        <Ionicons name="arrow-back" size={24} color="#fff" />
      </TouchableOpacity>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.rightContainer}>
        {onRefresh && (
          <TouchableOpacity onPress={handleRefresh} style={[styles.iconContainer, { marginRight: actionIcon ? 12 : 0 }]} activeOpacity={0.7}>
            <Animated.View style={{ transform: [{ rotate: spin }] }}>
              <Ionicons name="refresh" size={22} color="#fff" />
            </Animated.View>
          </TouchableOpacity>
        )}
        {actionIcon ? (
          <TouchableOpacity onPress={onActionPress} style={styles.iconContainer} activeOpacity={0.7}>
            <Ionicons name={actionIcon as any} size={24} color="#fff" />
          </TouchableOpacity>
        ) : (
          !onRefresh && <View style={styles.iconContainer} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 48,
    backgroundColor: '#4f46e5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#fff',
  },
  iconContainer: {
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  }
});
