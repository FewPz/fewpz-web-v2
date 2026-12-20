import type { ReactNode } from 'react'
import type { Locale } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/* ── Links ────────────────────────────────────────────────── */

export const LINKS = {
  paperDownloads: 'https://papermc.io/downloads/paper',
  paperInternals: 'https://docs.papermc.io/paper/dev/internals/#mojang-mapped-servers',
  paperDebugging: 'https://docs.papermc.io/paper/dev/debugging/',
  paperDebuggerSetup: 'https://docs.papermc.io/paper/dev/debugging/#setting-up-the-debugger',
  paperProjectSetup: 'https://docs.papermc.io/paper/dev/project-setup/',
  paperGettingStarted: 'https://docs.papermc.io/paper/getting-started/',
  paperCommands: 'https://docs.papermc.io/paper/reference/commands/',
  paperLifecycle: 'https://docs.papermc.io/paper/dev/lifecycle/',
  paperPluginYml: 'https://docs.papermc.io/paper/dev/plugin-yml/',
  paperUserdev: 'https://docs.papermc.io/paper/dev/userdev/',
  jbHotswap: 'https://support.jetbrains.com/hc/en-us/articles/40251995302034-HotSwap-in-IntelliJ-IDEA',
  jbAutoReload:
    'https://support.jetbrains.com/hc/en-us/articles/40248722309650-How-to-automatically-reload-changed-classes-in-IDEA',
  jbLimitations: 'https://www.jetbrains.com/help/idea/altering-the-program-s-execution-flow.html#hotswap-limitations',
  jbExecutionFlow: 'https://www.jetbrains.com/help/idea/altering-the-program-s-execution-flow.html',
  jbDcevm:
    'https://support.jetbrains.com/hc/en-us/articles/40254848823314-How-to-use-Dynamic-Code-Evolution-VM-DCEVM-in-IntelliJ-Java-debugger',
  jbr: 'https://github.com/JetBrains/JetBrainsRuntime',
  jbrReleases: 'https://github.com/JetBrains/JetBrainsRuntime/releases',
  runTask: 'https://github.com/jpenilla/run-task',
  runTaskReleases: 'https://github.com/jpenilla/run-task/releases',
  runTaskWiki: 'https://github.com/jpenilla/run-task/wiki/Run-Tasks',
  runPaperPortal: 'https://plugins.gradle.org/plugin/xyz.jpenilla.run-paper',
  runPaperPortal310: 'https://plugins.gradle.org/plugin/xyz.jpenilla.run-paper/3.1.0',
  jvmti: 'https://docs.oracle.com/en/java/javase/21/docs/specs/jvmti.html',
  jdwp: 'https://docs.oracle.com/en/java/javase/21/docs/specs/jdwp/jdwp-protocol.html',
  jdi: 'https://docs.oracle.com/en/java/javase/21/docs/api/jdk.jdi/com/sun/jdi/VirtualMachine.html',
  hotswapAgentRepo: 'https://github.com/HotswapProjects/HotswapAgent',
  hotswapAgentReleases: 'https://github.com/HotswapProjects/HotswapAgent/releases',
  hotswapAgentSite: 'https://hotswapagent.org/',
  hotswapAgentQuickStart: 'https://hotswapagent.org/mydoc_quickstart-jdk17.html',
} as const

/* ── Diagrams (labels per language) ───────────────────────── */

export const DIAGRAMS: Record<Locale, Record<'HOTSWAP_FLOW' | 'CHOOSE_FLOW', string>> = {
  th: {
    HOTSWAP_FLOW: `
flowchart LR
  edit["แก้โค้ด<br/>แล้ว Compile"]:::blue --> ide["IntelliJ<br/>Debugger"]:::red
  ide -- "JDWP" --> jvm["JVM ของ Paper<br/>Redefine Class"]:::yellow
  jvm --> test["เข้าเกม<br/>ไปลอง"]:::green
  test -.-> edit`,
    CHOOSE_FLOW: `
flowchart LR
  q["เพิ่งแก้อะไรไป?"]:::muted
  q --> body["Logic / ข้อความ<br/>ใน Method เดิม"]:::blue
  body --> std["Standard HotSwap"]:::green
  q --> shape["เพิ่ม / ลบ<br/>Method, Field, Class"]:::blue
  shape --> enh["Enhanced HotSwap<br/>JBR + HotswapAgent"]:::yellow
  q --> cfg["config.yml"]:::blue
  cfg --> reload["เขียน Config Reload เอง"]:::yellow
  q --> big["Superclass, plugin.yml,<br/>Dependency, onEnable()"]:::blue
  big --> restart["Build แล้ว Restart"]:::red`,
  },
  en: {
    HOTSWAP_FLOW: `
flowchart LR
  edit["Edit code<br/>and compile"]:::blue --> ide["IntelliJ<br/>Debugger"]:::red
  ide -- "JDWP" --> jvm["Paper's JVM<br/>redefines the class"]:::yellow
  jvm --> test["Try it<br/>in game"]:::green
  test -.-> edit`,
    CHOOSE_FLOW: `
flowchart LR
  q["What did you change?"]:::muted
  q --> body["Logic / text inside<br/>an existing method"]:::blue
  body --> std["Standard HotSwap"]:::green
  q --> shape["Added / removed<br/>methods, fields, classes"]:::blue
  shape --> enh["Enhanced HotSwap<br/>JBR + HotswapAgent"]:::yellow
  q --> cfg["config.yml"]:::blue
  cfg --> reload["Write your own config reload"]:::yellow
  q --> big["Superclass, plugin.yml,<br/>dependencies, onEnable()"]:::blue
  big --> restart["Build and restart"]:::red`,
  },
}

/* ── Code samples ─────────────────────────────────────────── */

export const PROJECT_TREE = `
smilekrub-hotswap-demo/
├── build.gradle.kts
├── settings.gradle.kts
├── gradlew
├── gradlew.bat
├── gradle/wrapper/
└── src/main/
    ├── java/com/smilekrub/demo/HotSwapPlugin.java
    └── resources/plugin.yml`

export const SETTINGS_GRADLE = `rootProject.name = "smilekrub-hotswap-demo"`

export const BUILD_GRADLE = `
plugins {
    java
    id("xyz.jpenilla.run-paper") version "3.1.0"
}

group = "com.smilekrub.demo"
version = "1.0.0"

repositories {
    mavenCentral()
    maven("https://repo.papermc.io/repository/maven-public/") {
        name = "papermc"
    }
}

dependencies {
    compileOnly("io.papermc.paper:paper-api:26.3.build.277-stable")
}

java {
    toolchain.languageVersion.set(JavaLanguageVersion.of(25))
}

tasks {
    runServer {
        minecraftVersion("26.3")
        build(277)
        javaLauncher.set(javaToolchains.launcherFor {
            languageVersion.set(JavaLanguageVersion.of(25))
        })
        jvmArgs(
            "-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=127.0.0.1:5005"
        )
    }
}`

export const PLUGIN_JAVA = `
package com.smilekrub.demo;

import org.bukkit.command.Command;
import org.bukkit.command.CommandSender;
import org.bukkit.plugin.java.JavaPlugin;

public final class HotSwapPlugin extends JavaPlugin {

    private int count = 0;

    @Override
    public void onEnable() {
        getLogger().info("Smilekrub HotSwap demo enabled!");
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command,
                             String label, String[] args) {
        if (!command.getName().equalsIgnoreCase("hotdemo")) {
            return false;
        }

        count++;
        sender.sendMessage("Version 1 | Count: " + count);
        return true;
    }
}`

export const PLUGIN_YML = `
name: SmilekrubHotSwapDemo
version: '1.0.0'
main: com.smilekrub.demo.HotSwapPlugin
api-version: '26.3'
author: FewPz
website: https://smilekrub.net
commands:
  hotdemo:
    description: Test JVM HotSwap
    usage: /hotdemo`

export const JAVA_JAR_COMMAND =
  'java -agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=127.0.0.1:5005 -jar paper.jar --nogui'

export const INTELLIJ_HOTSWAP_PATH = `
Settings
└── Build, Execution, Deployment
    └── Debugger
        └── HotSwap`

export const ENHANCED_JVM_OPTIONS = `
-XX:+AllowEnhancedClassRedefinition
-XX:HotswapAgent=fatjar
-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=127.0.0.1:5005`

export const ENHANCED_GRADLE = `
import org.gradle.jvm.toolchain.JvmVendorSpec

tasks.runServer {
    minecraftVersion("26.3")
    build(277)

    javaLauncher = javaToolchains.launcherFor {
        languageVersion = JavaLanguageVersion.of(25)
        vendor = JvmVendorSpec.JETBRAINS
    }

    jvmArgs(
        "-XX:+AllowEnhancedClassRedefinition",
        "-XX:HotswapAgent=fatjar",
        "-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=127.0.0.1:5005"
    )
}`

/* ── Inline helpers ───────────────────────────────────────── */

/** Bold inline text */
export const b = (text: ReactNode) => <strong className="text-foreground">{text}</strong>

const PILL = {
  yes: 'bg-g-green-soft text-g-green-ink',
  no: 'bg-g-red-soft text-g-red-ink',
  partial: 'bg-g-yellow-soft text-g-yellow-ink',
} as const

/** Small coloured badge for "supported / not supported" table cells. */
function Pill({ tone, children }: { tone: keyof typeof PILL; children: ReactNode }) {
  return (
    <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap', PILL[tone])}>
      {children}
    </span>
  )
}

export const yes = (text: ReactNode = 'รองรับ') => <Pill tone="yes">{text}</Pill>
export const no = (text: ReactNode = 'ไม่รองรับ') => <Pill tone="no">{text}</Pill>
export const partial = (text: ReactNode) => <Pill tone="partial">{text}</Pill>
