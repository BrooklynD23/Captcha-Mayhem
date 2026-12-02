/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — src/components/animated-splash.tsx
 *
 * Native (iOS/Android) launch splash. The app keeps Expo's static splash on
 * screen until this overlay mounts, then plays a short logo reveal and
 * removes itself. AnimatedSplashOverlay is the export that app/_layout.tsx
 * uses; AnimatedIcon is an extra logo animation that nothing imports yet.
 */
import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, { Easing, Keyframe } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

// Starting zoom for the background square. The divisor 90 is a hand-picked
// value; the code does not say why it was chosen.
const INITIAL_SCALE_FACTOR = Dimensions.get('screen').height / 90;
// Length of the reveal animation, in milliseconds.
const DURATION = 600;

/**
 * Full-screen overlay shown over the game at launch.
 *
 * Phase 1 renders a static logo and hides the native splash once laid out.
 * Phase 2 plays the fade-out, then sets `visible` to false to unmount.
 *
 * @returns The overlay element, or null once the animation has finished.
 */
export function AnimatedSplashOverlay() {
  // True once the static logo has laid out and the animation may start.
  const [animate, setAnimate] = useState(false);
  // Turns false when the animation ends, which removes the overlay.
  const [visible, setVisible] = useState(true);

  // Animation finished: render nothing so the game underneath is visible.
  if (!visible) return null;

  // Logo fade-out: fully visible at first, then transparent by the end.
  const splashKeyframe = new Keyframe({
    0: {
      transform: [{ scale: 1 }],
      opacity: 1,
    },
    20: {
      opacity: 1,
    },
    70: {
      opacity: 0,
      easing: Easing.elastic(0.7),
    },
    100: {
      opacity: 0,
      transform: [{ scale: 1 }],
      easing: Easing.elastic(0.7),
    },
  });

  // The Expo logo, shared by the static and animated branches below.
  const image = <Image style={styles.image} source={require('@/assets/images/expo-logo.png')} />;

  return animate ? (
    <Animated.View
      entering={splashKeyframe.duration(DURATION).withCallback((finished) => {
        'worklet';
        // Runs on the UI thread when the animation ends. Hand the state change
        // back to the JS thread, which is where React state can be set.
        if (finished) {
          scheduleOnRN(setVisible, false);
        }
      })}
      style={styles.splashOverlay}>
      {image}
    </Animated.View>
  ) : (
    <View
      onLayout={() => {
        // Hide the native splash only after this view has laid out, so the
        // logo is already on screen. Then start the animation.
        SplashScreen.hideAsync().finally(() => {
          setAnimate(true);
        });
      }}
      style={styles.splashOverlay}>
      {image}
    </View>
  );
}

// Background square: zooms from INITIAL_SCALE_FACTOR down to full size.
const keyframe = new Keyframe({
  0: {
    transform: [{ scale: INITIAL_SCALE_FACTOR }],
  },
  100: {
    transform: [{ scale: 1 }],
    easing: Easing.elastic(0.7),
  },
});

// Logo: hidden and enlarged at first, then settles to full size and opacity.
const logoKeyframe = new Keyframe({
  0: {
    transform: [{ scale: 1.3 }],
    opacity: 0,
  },
  40: {
    transform: [{ scale: 1.3 }],
    opacity: 0,
    easing: Easing.elastic(0.7),
  },
  100: {
    opacity: 1,
    transform: [{ scale: 1 }],
    easing: Easing.elastic(0.7),
  },
});

// Glow: one slow spin. 7200deg is 20 full turns over the 4-minute duration.
const glowKeyframe = new Keyframe({
  0: {
    transform: [{ rotateZ: '0deg' }],
  },
  100: {
    transform: [{ rotateZ: '7200deg' }],
  },
});

/**
 * Animated logo with a rotating glow behind it. Not used by the app yet.
 *
 * @returns A View containing the glow, the background square, and the logo.
 */
export function AnimatedIcon() {
  return (
    <View style={styles.iconContainer}>
      {/* 4-minute duration keeps the glow rotation very slow. */}
      <Animated.View entering={glowKeyframe.duration(60 * 1000 * 4)} style={styles.glow}>
        <Image style={styles.glow} source={require('@/assets/images/logo-glow.png')} />
      </Animated.View>

      <Animated.View entering={keyframe.duration(DURATION)} style={styles.background} />
      <Animated.View style={styles.imageContainer} entering={logoKeyframe.duration(DURATION)}>
        <Image style={styles.image} source={require('@/assets/images/expo-logo.png')} />
      </Animated.View>
    </View>
  );
}

// Layout and color styles shared by the splash components above.
const styles = StyleSheet.create({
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
    zIndex: 100,
  },
  // Expo logo size in px.
  image: {
    width: 76,
    height: 71,
  },
  // Blue rounded square. experimental_backgroundImage takes a CSS gradient.
  background: {
    borderRadius: 40,
    experimental_backgroundImage: `linear-gradient(180deg, #3C9FFE, #0274DF)`,
    width: 128,
    height: 128,
    position: 'absolute',
  },
  // Full-screen blue cover. zIndex 1000 keeps it above the game screen.
  splashOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#208AEF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
});
