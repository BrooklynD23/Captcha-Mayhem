/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — src/components/animated-splash.web.tsx
 *
 * Web build of animated-splash.tsx. Expo picks this file over the native one
 * on web. The web build has no native splash to hide, so
 * AnimatedSplashOverlay renders nothing. AnimatedIcon keeps the same logo
 * animation, with a CSS-styled background.
 */
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Animated, { Keyframe, Easing } from 'react-native-reanimated';

import classes from './animated-splash.module.css';
// Length of the web logo animation, in milliseconds.
const DURATION = 300;

/**
 * Web stand-in for the native overlay. Web has no native splash to hide.
 *
 * @returns Always null.
 */
export function AnimatedSplashOverlay() {
  // Nothing to render on web; the native splash flow does not exist here.
  return null;
}

// Background square: grows from nothing with a slight overshoot.
const keyframe = new Keyframe({
  0: {
    transform: [{ scale: 0 }],
  },
  60: {
    transform: [{ scale: 1.2 }],
    easing: Easing.elastic(1.2),
  },
  100: {
    transform: [{ scale: 1 }],
    easing: Easing.elastic(1.2),
  },
});

// Logo: fades in while overshooting, then settles to full size.
const logoKeyframe = new Keyframe({
  0: {
    opacity: 0,
  },
  60: {
    transform: [{ scale: 1.2 }],
    opacity: 0,
    easing: Easing.elastic(1.2),
  },
  100: {
    transform: [{ scale: 1 }],
    opacity: 1,
    easing: Easing.elastic(1.2),
  },
});

// Glow: spins in, then keeps spinning slowly.
const glowKeyframe = new Keyframe({
  0: {
    transform: [{ rotateZ: '-180deg' }, { scale: 0.8 }],
    opacity: 0,
  },
  // NOTE: the key is DURATION / 1000 (0.3), not a percentage like the other
  // keys. It is probably meant to be 30. Left unchanged; flagged for review.
  [DURATION / 1000]: {
    transform: [{ rotateZ: '0deg' }, { scale: 1 }],
    opacity: 1,
    easing: Easing.elastic(0.7),
  },
  100: {
    transform: [{ rotateZ: '7200deg' }],
  },
});

/**
 * Animated logo with a glow, for web. Not used by the app yet.
 *
 * @returns A View containing the glow, the CSS background, and the logo.
 */
export function AnimatedIcon() {
  return (
    <View style={styles.iconContainer}>
      {/* 4-minute duration keeps the glow rotation very slow. */}
      <Animated.View entering={glowKeyframe.duration(60 * 1000 * 4)} style={styles.glow}>
        <Image style={styles.glow} source={require('@/assets/images/logo-glow.png')} />
      </Animated.View>

      <Animated.View style={styles.background} entering={keyframe.duration(DURATION)}>
        <div className={classes.expoLogoBackground} />
      </Animated.View>

      <Animated.View style={styles.imageContainer} entering={logoKeyframe.duration(DURATION)}>
        <Image style={styles.image} source={require('@/assets/images/expo-logo.png')} />
      </Animated.View>
    </View>
  );
}

// Layout styles for the web logo.
const styles = StyleSheet.create({
  // Unused in this file; kept from the Expo template. Not removed here.
  container: {
    alignItems: 'center',
    width: '100%',
    zIndex: 1000,
    position: 'absolute',
    top: 128 / 2 + 138,
  },
  // Centers the logo inside its wrapper.
  imageContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Glow image, sized 201px to match the glow asset.
  glow: {
    width: 201,
    height: 201,
    position: 'absolute',
  },
  // Fixed 128px box that holds the glow, background and logo.
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 128,
    height: 128,
  },
  // Expo logo, absolutely positioned on top of the background square.
  image: {
    position: 'absolute',
    width: 76,
    height: 71,
  },
  // Square the CSS gradient div fills.
  background: {
    width: 128,
    height: 128,
    position: 'absolute',
  },
});
