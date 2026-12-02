#!/usr/bin/env node

/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — scripts/reset-project.js
 *
 * Expo template helper, run with `npm run reset-project`. It resets the app
 * to a blank starter. It is not used by the game itself.
 *
 * WARNING: this deletes the game. Answering "n" permanently removes /src and
 * /scripts, which hold all of the app's code. (An answer that is neither y,
 * n, nor Enter exits without changing anything.)
 * Answering "y" (or just pressing Enter) moves them to /example instead.
 * Run it only from the repo root, and only on a copy or after committing.
 *
 * Both answers also touch the demo images in /assets/images listed below, and
 * then create a blank src/app/index.tsx and src/app/_layout.tsx.
 * You can remove the `reset-project` script from package.json and safely delete
 * this file once you no longer need it.
 */

// Node built-ins: fs for file operations, path for building paths, readline for
// the Y/n prompt.
const fs = require("fs");
const path = require("path");
const readline = require("readline");

// Folder the script was started from. Every path below is resolved against it.
const root = process.cwd();
// Top-level folders that are moved to /example or deleted.
const oldDirs = ["src", "scripts"];
// Folder that receives moved files when the user answers "y".
const exampleDir = "example";
// Location of the new blank app folder, created after the cleanup.
const newAppDir = "src/app";
// Absolute path of /example, built from the repo root.
const exampleDirPath = path.join(root, exampleDir);
// Demo images and folders used only by the files in /src
const exampleAssets = [
  "expo-badge.png",
  "expo-badge-white.png",
  "expo-logo.png",
  "logo-glow.png",
  "react-logo.png",
  "react-logo@2x.png",
  "react-logo@3x.png",
  "tutorial-web.png",
  "tabIcons",
];

// Starter screen written to src/app/index.tsx.
const indexContent = `import { Text, View, StyleSheet } from "react-native";

export default function Index() {
  return (
    <View style={styles.container}>
      <Text>Edit src/app/index.tsx to edit this screen.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
`;

// Minimal root layout written to src/app/_layout.tsx.
const layoutContent = `import { Stack } from "expo-router";

export default function RootLayout() {
  return <Stack />;
}
`;

// Terminal prompt used to read the Y/n answer.
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

/**
 * Moves or deletes the old folders and demo assets, then writes the new
 * blank app files. Any error is caught and printed, and the script stops there.
 *
 * @param userInput - The answer to the prompt, lowercased: "y" moves the old
 *   files to /example; "n" deletes them permanently.
 * @returns A promise that resolves when the reset has finished or failed.
 */
const moveDirectories = async (userInput) => {
  try {
    // "y": create /example and its assets folder before moving files into it.
    if (userInput === "y") {
      // Create the app-example directory
      await fs.promises.mkdir(exampleDirPath, { recursive: true });
      await fs.promises.mkdir(path.join(exampleDirPath, "assets/images"), { recursive: true });
      console.log(`📁 /${exampleDir} directory created.`);
    }

    // Move old directories to new app-example directory or delete them
    for (const dir of oldDirs) {
      const oldDirPath = path.join(root, dir);
      if (fs.existsSync(oldDirPath)) {
        if (userInput === "y") {
          // Safe path: move the folder into /example.
          const newDirPath = path.join(root, exampleDir, dir);
          await fs.promises.rename(oldDirPath, newDirPath);
          console.log(`➡️ /${dir} moved to /${exampleDir}/${dir}.`);
        } else {
          // Destructive path: removes the folder and its contents for good.
          await fs.promises.rm(oldDirPath, { recursive: true, force: true });
          console.log(`❌ /${dir} deleted.`);
        }
      } else {
        console.log(`➡️ /${dir} does not exist, skipping.`);
      }
    }

    // Move demo assets to /example or delete them
    for (const asset of exampleAssets) {
      const assetPath = path.join(root, "assets/images", asset);
      if (fs.existsSync(assetPath)) {
        if (userInput === "y") {
          // Safe path: move the demo asset into /example.
          const newAssetPath = path.join(exampleDirPath, "assets/images", asset);
          await fs.promises.rename(assetPath, newAssetPath);
          console.log(
            `➡️ /assets/images/${asset} moved to /${exampleDir}/assets/images/${asset}.`
          );
        } else {
          // Destructive path: removes the demo asset for good.
          await fs.promises.rm(assetPath, { recursive: true, force: true });
          console.log(`❌ /assets/images/${asset} deleted.`);
        }
      }
    }

    // Create new /src/app directory
    const newAppDirPath = path.join(root, newAppDir);
    await fs.promises.mkdir(newAppDirPath, { recursive: true });
    console.log("\n📁 New /src/app directory created.");

    // Create index.tsx
    const indexPath = path.join(newAppDirPath, "index.tsx");
    await fs.promises.writeFile(indexPath, indexContent);
    console.log("📄 src/app/index.tsx created.");

    // Create _layout.tsx
    const layoutPath = path.join(newAppDirPath, "_layout.tsx");
    await fs.promises.writeFile(layoutPath, layoutContent);
    console.log("📄 src/app/_layout.tsx created.");

    // Print the next steps; the /example line only applies after a move.
    console.log("\n✅ Project reset complete. Next steps:");
    console.log(
      `1. Run \`npx expo start\` to start a development server.\n2. Edit src/app/index.tsx to edit the main screen.\n3. Put all your application code in /src, only screens and layout files should be in /src/app.${
        userInput === "y"
          ? `\n4. Delete the /${exampleDir} directory when you're done referencing it.`
          : ""
      }`
    );
  } catch (error) {
    console.error(`❌ Error during script execution: ${error.message}`);
  }
};

// Ask before touching any files. An empty answer counts as "y", the safe
// choice.
rl.question(
  "Do you want to move existing files to /example instead of deleting them? (Y/n): ",
  (answer) => {
    // Normalize: trim spaces, lowercase, and default an empty answer to "y".
    const userInput = answer.trim().toLowerCase() || "y";
    if (userInput === "y" || userInput === "n") {
      // Run the reset, then close the prompt whether it succeeded or not.
      moveDirectories(userInput).finally(() => rl.close());
    } else {
      // Anything else exits without changing any files.
      console.log("❌ Invalid input. Please enter 'Y' or 'N'.");
      rl.close();
    }
  }
);
