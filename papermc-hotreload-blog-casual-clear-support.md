# Hot Reload ใน Minecraft มีจริงไหม? มาลองพัฒนา Paper Plugin แบบไม่ต้อง Restart Server กัน

> แก้โค้ด Java แล้วลองในเกมต่อได้เลย ด้วย JVM HotSwap, IntelliJ IDEA และ Gradle

> **เวอร์ชันอ้างอิง ณ 20 ธันวาคม 2026:** บทความนี้ใช้ Paper **26.3 Build #277 (Stable)** และ Java **25**. หน้า Downloads ของ PaperMC แสดง 26.3 เป็นรุ่น Stable ปัจจุบัน ส่วน 26.4.1 อยู่ในกลุ่ม Experimental จึงยังไม่เลือกมาเป็นฐานของ Tutorial นี้ ([Paper Downloads](https://papermc.io/downloads/paper), [PaperMC Java requirements](https://docs.papermc.io/paper/getting-started/)).

ใครเคยทำ Minecraft Plugin ด้วย PaperMC น่าจะเคยเจอโมเมนต์นี้: แก้โค้ดไปแค่บรรทัดเดียว แต่กว่าจะเห็นผลต้อง Build Plugin, เอาไฟล์ JAR ไปวาง, Restart Server แล้วค่อยกลับเข้าเกมมาลองใหม่ วนแบบนี้หลายรอบเข้าก็เริ่มเสียจังหวะเหมือนกัน

ถ้าเป็นฝั่ง Web Development เราคงคุ้นกับเครื่องมืออย่าง Vite ที่มี Hot Module Replacement (HMR) ช่วยให้เห็นผลจากการแก้โค้ดได้เร็วขึ้น แล้วฝั่ง Minecraft มีอะไรคล้าย ๆ แบบนี้ไหมนะ?

คำตอบคือ **มีครับ!** ในฝั่ง Java เราสามารถใช้ความสามารถที่เรียกว่า **HotSwap** ของ Java Virtual Machine (JVM) เพื่อเปลี่ยนโค้ดของ Plugin ที่กำลังทำงานอยู่ได้เลย โดยไม่ต้อง Restart Server — แต่มีเงื่อนไขนิดหนึ่งว่า การเปลี่ยนแปลงนั้นต้องเป็นแบบที่ JVM รองรับด้วย

ในบทความนี้เราจะค่อย ๆ ทำความรู้จักว่า HotSwap ทำงานยังไง ต้องตั้งค่า PaperMC กับ IntelliJ IDEA ตรงไหนบ้าง แล้วลองดูตัวอย่าง Plugin เล็ก ๆ ที่ใช้สาธิตการเปลี่ยนโค้ดขณะที่ Server ยังเปิดอยู่

## 1. แล้ว PaperMC ทำ HotSwap ได้จริงไหม?

**ได้ครับ แต่ต้องเข้าใจให้ตรงกันก่อนว่า PaperMC ไม่ได้มีระบบ Hot Reload Plugin ของตัวเองแบบกดปุ่มแล้วโหลด Plugin ใหม่ทุกอย่าง** สิ่งที่ PaperMC ทำคือเตรียม Runtime ที่ใช้ Mojang mappings ให้ตรงกับฝั่งพัฒนา ซึ่งช่วยให้ Debug และ HotSwap Plugin ได้สะดวกขึ้น ส่วนการเปลี่ยน Class ที่กำลังทำงานจริง ๆ เป็นความสามารถของ JVM และ Debugger ที่เราใช้ เช่น IntelliJ IDEA

ในเอกสาร [Minecraft Internals ของ PaperMC](https://docs.papermc.io/paper/dev/internals/#mojang-mapped-servers) มีข้อความระบุว่า Mojang-mapped server ช่วยให้การ Debug ง่ายขึ้นและทำให้ HotSwap Plugin ได้ โดย Paper ใช้ Mojang-mapped runtime เป็นค่าเริ่มต้นตั้งแต่ 1.20.5 เป็นต้นมา

พูดง่าย ๆ คือ:

- **PaperMC รองรับ workflow ที่ทำ HotSwap ได้สะดวกขึ้น** เพราะชื่อ Class/Method ที่ใช้ตอนพัฒนาตรงกับ Runtime มากขึ้น
- **JVM เป็นตัวทำ Class Redefinition** หรือแทนที่ Bytecode ของ Class ที่โหลดอยู่
- **IntelliJ IDEA เป็นตัวสั่ง Reload Class** ผ่าน Debugger หลังจากเรา Compile โค้ดใหม่

ดังนั้น ถ้า Plugin ของเราใช้ Paper API ทั่วไป ก็ไม่ต้องติดตั้ง Plugin Hot Reload เพิ่มบน Server และไม่ต้องใช้ NMS หรือ `paperweight-userdev` เพื่อทำ Standard HotSwap

### สรุปสั้น ๆ ว่าอะไรทำได้บ้าง

| สิ่งที่ต้องการเปลี่ยน | Standard JVM HotSwap | Enhanced HotSwap |
| --- | --- | --- |
| แก้โค้ดภายใน Method เดิม | **รองรับ** | **รองรับ** |
| เพิ่มหรือลบ Method / Field | **ไม่รองรับ** | **รองรับเมื่อใช้ Runtime และ Agent ที่เข้ากันได้** |
| เปลี่ยนโครงสร้าง Class เช่น Superclass | **ไม่รองรับ** | **ไม่รองรับโดยทั่วไป** |
| แก้ `plugin.yml` | **ไม่รองรับ** | **ไม่รองรับ** |
| โหลด `config.yml` ใหม่ | **ต้องเขียนระบบ Reload เอง** | **ต้องเขียนระบบ Reload เอง** |
| เรียก `onEnable()` ใหม่อัตโนมัติ | **ไม่ทำให้เอง** | **ไม่ทำให้เอง** |

คำว่า Enhanced HotSwap ในตารางหมายถึงการใช้ JVM ที่รองรับ Enhanced Class Redefinition เช่น JetBrains Runtime ที่เปิดความสามารถนี้ หรือ DCEVM ร่วมกับ HotswapAgent ไม่ใช่ฟีเจอร์ที่ Paper เปิดให้โดยอัตโนมัติ

รายละเอียดข้อจำกัดและวิธีตั้งค่าจะอธิบายต่อในหัวข้อ 6 และ 7

## 2. Hot Reload, HotSwap และ Plugin Reload เหมือนกันไหม?

ชื่อคล้ายกัน แต่ทำงานคนละแบบ ลองดูตารางนี้ก่อน จะได้ไม่เผลอใช้คำสั่งผิดกับสิ่งที่เราต้องการ

| วิธี | ทำอะไร | ใช้แทน HotSwap ได้ไหม? |
| --- | --- | --- |
| Restart Server | ปิดและเปิด JVM ใหม่ ทำให้ Plugin โหลดจาก JAR ใหม่ | ใช้ได้ แต่ต้อง Restart |
| `/reload` | พยายาม Reload Plugin และส่วนต่าง ๆ ของ Server | **ไม่แนะนำ** — Paper ระบุว่าคำสั่งนี้ Deprecated for removal และแนะนำให้ Restart เมื่อต้องการอัปเดต Plugin |
| `/paper reload` | Reload การตั้งค่าของ Paper บางส่วน | **ไม่ได้** — เป็นคำสั่งที่ Paper ระบุว่า Unsupported และไม่ได้ Reload Plugin หรือ `spigot.yml` |
| Standard JVM HotSwap | เปลี่ยน Method Body ของ Class ที่โหลดอยู่ ผ่าน Debugger | **ได้** สำหรับการแก้ Method Body ที่ JVM รองรับ |
| Enhanced HotSwap | ใช้ Runtime ที่รองรับการเปลี่ยนโครงสร้าง Class ร่วมกับ Agent | **ได้มากกว่า Standard** แต่ยังมีข้อจำกัด |
| Configuration Reload | Plugin อ่านไฟล์ Config ใหม่ผ่านโค้ดที่เราเขียนไว้ | ใช้เปลี่ยนค่า Config ได้ แต่ไม่ใช่การเปลี่ยน Java Bytecode |

จุดที่อยากเน้นคือ `/reload` ไม่ใช่ HotSwap ครับ Paper ระบุชัดว่าคำสั่ง `/reload` ถูก Deprecated for removal และแนะนำให้ Restart Server เมื่อต้องการอัปเดต Plugin ส่วน `/paper reload` เป็นคำสั่ง Unsupported สำหรับ Reload Paper configuration บางส่วนเท่านั้น ไม่ได้ Reload Plugin และไม่ได้ Reload `spigot.yml`

ถ้าต้องการเปลี่ยน Java Code ระหว่างพัฒนา ให้ใช้ Debugger HotSwap ส่วนถ้าต้องการให้ Plugin อ่าน `config.yml` ใหม่ ต้องเขียนขั้นตอน Reload Config ของ Plugin เอง เช่น เรียก `reloadConfig()` แล้วนำค่าที่อ่านใหม่ไปอัปเดตตัวแปรหรือระบบที่ใช้งานอยู่

อ่านเพิ่มได้ที่ [PaperMC Commands](https://docs.papermc.io/paper/reference/commands/) และ [PaperMC Lifecycle API](https://docs.papermc.io/paper/dev/lifecycle/)

## 3. เบื้องหลัง HotSwap มันทำงานยังไง?

ก่อนอื่นมาดูเส้นทางปกติของ Java กันก่อน เวลาเราเขียน Java Source Code แล้วสั่ง Compile โค้ดจะถูกแปลงเป็น Bytecode และเก็บอยู่ในไฟล์ `.class` จากนั้น Class Loader ก็จะโหลด Class เหล่านี้เข้าไปใน JVM

แต่พอเราเปิด HotSwap ขึ้นมา แทนที่จะปิด Server แล้วเริ่ม JVM ใหม่ Debugger จะส่ง Class เวอร์ชันที่ Compile ใหม่เข้าไปให้ JVM เปลี่ยนนิยามของ Class ที่โหลดอยู่แล้ว กระบวนการนี้เรียกว่า Class Redefinition

```mermaid
flowchart LR
    A[Edit Java Source] --> B[Compile Changed Code]
    B --> C[IDE Debugger]
    C -->|JDWP| D[Running JVM]
    D --> E[Redefine Loaded Class]
    E --> F[Test in Minecraft]
    F --> A
```

เบื้องหลังมีศัพท์เทคนิคอยู่ 3 ตัวที่อาจเจอเวลาอ่านเอกสาร ได้แก่ Java Debug Interface (JDI), Java Debug Wire Protocol (JDWP) และ JVM Tool Interface (JVMTI) ไม่ต้องจำทั้งหมดตั้งแต่แรกก็ได้ แค่รู้ว่าองค์ประกอบเหล่านี้ช่วยให้ Debugger ติดต่อและสั่งงาน JVM ได้

จุดที่น่าสนใจคือ HotSwap แบบมาตรฐานไม่ได้สร้าง Object เดิมขึ้นมาใหม่ เพราะฉะนั้นค่าที่เก็บอยู่ใน Field หรือ Static State ก็ยังอยู่ ไม่ได้ถูก Reset แค่เพราะเราเปลี่ยนโค้ด แต่มีข้อควรรู้อีกนิด: ถ้า Method ไหนกำลังทำงานค้างอยู่บน Call Stack ตอน HotSwap มันอาจทำงานด้วยโค้ดเดิมต่อไปจนกว่าจะจบ Method นั้น

ถ้าอยากลงรายละเอียดต่อ ลองดูเอกสารของ [Oracle – JDI VirtualMachine](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.jdi/com/sun/jdi/VirtualMachine.html), [JDWP Specification](https://docs.oracle.com/en/java/javase/21/docs/specs/jdwp/jdwp-protocol.html) และ [JVMTI Specification](https://docs.oracle.com/en/java/javase/21/docs/specs/jvmti.html)

## 4. เตรียมเครื่องมือให้พร้อมก่อนลงมือ

ก่อนเริ่ม ลองเช็กเวอร์ชันกันก่อน ตัวอย่างในบทความนี้อ้างอิง Paper รุ่น Stable ที่หน้า Downloads แสดง ณ วันที่ 20 ธันวาคม 2026 คือ **Paper 26.3 Build #277** ส่วน Paper 26.4.1 ยังอยู่ในกลุ่ม Experimental เราเลยเลือกใช้ Stable เป็นตัวตั้งต้น จะได้ทำตามได้บนเวอร์ชันที่ปล่อยใช้งานจริง

| เครื่องมือ | เวอร์ชัน / รายละเอียด |
| --- | --- |
| Minecraft Java Edition / Paper | 26.3 / Build #277 (Stable) |
| Java Development Kit | 25 |
| IDE | IntelliJ IDEA |
| Build Tool | Gradle 9.7+ (ใช้ Gradle Wrapper) |
| Gradle Plugin | `xyz.jpenilla.run-paper` 3.1.0 |
| Paper API | `26.3.build.277-stable` |
| Debug Port | 5005 (localhost เท่านั้น) |

มีจุดที่ต้องจำไว้คือ Paper 26.1 ขึ้นไปต้องใช้ Java 25 ตาม [ตารางเวอร์ชัน Java ของ PaperMC](https://docs.papermc.io/paper/getting-started/) ส่วน `run-paper` 3.1.0 ที่ใช้อยู่ระบุว่าต้องใช้ Gradle 9.7 ขึ้นไป เช็กข้อมูลได้จาก [Gradle Plugin Portal](https://plugins.gradle.org/plugin/xyz.jpenilla.run-paper) และ [run-task releases](https://github.com/jpenilla/run-task/releases)

**หมายเหตุ:** ถ้าอยากลอง Paper 26.4.1 Experimental ก็ทำได้ แต่ต้องเปลี่ยน `minecraftVersion`, Paper API dependency และ `api-version` ให้ตรงกันด้วย และอย่าลืมว่าเวอร์ชันนี้ยังเป็น Experimental ไม่ใช่ฐาน Stable ที่เราใช้ในบทความนี้

### Step 1: สร้างโปรเจกต์ Gradle

เริ่มจากเปิด IntelliJ IDEA แล้วสร้าง Java Project เลือก Gradle และ Kotlin DSL จากนั้นตั้ง Project SDK ให้เป็น JDK 25 เท่านี้ก็พร้อมเริ่มวางโครงโปรเจกต์แล้ว

โครงสร้างโปรเจกต์ที่เราจะได้หน้าตาประมาณนี้:

```text
smilekrub-hotswap-demo/
├── build.gradle.kts
├── settings.gradle.kts
├── gradlew
├── gradlew.bat
├── gradle/wrapper/
└── src/main/
    ├── java/com/smilekrub/demo/HotSwapPlugin.java
    └── resources/plugin.yml
```

`settings.gradle.kts`

```kotlin
rootProject.name = "smilekrub-hotswap-demo"
```

ใช้ Gradle 9.7 ขึ้นไปเพื่อสร้าง Wrapper ครั้งแรก: `gradle wrapper --gradle-version 9.7` จากนั้นควร Commit ไฟล์ `gradlew`, `gradlew.bat`, `gradle/wrapper/gradle-wrapper.jar` และ `gradle-wrapper.properties` ไปพร้อมโปรเจกต์

`build.gradle.kts`

```kotlin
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
}
```

`run-paper` เป็นตัวช่วยที่สะดวกมาก เพราะมันดาวน์โหลด Paper และเปิด Development Server พร้อม Plugin ที่เรา Build จากโปรเจกต์ให้ได้เลย ไม่ต้องไปหา Server JAR หรือคัดลอก Plugin เองทุกครั้ง อีกอย่าง `run-task` ตั้งค่า `disable.watchdog=true` ให้กับ `RunServer` เป็นค่าเริ่มต้นอยู่แล้ว เพื่อไม่ให้ Watchdog ปิด Development Server ตอนเราหยุดโค้ดไว้ที่ Breakpoint นาน ๆ แต่ถ้าเปิด Paper ด้วย `java -jar` เองและจำเป็นต้องหยุดที่ Breakpoint นาน ค่อยพิจารณาเพิ่ม `-Ddisable.watchdog=true` เองนะครับ ใช้เฉพาะ Development Server ก็พอ ไม่ควรเอาไปใช้กับ Production

แหล่งข้อมูลเพิ่มเติม: [run-task](https://github.com/jpenilla/run-task), [Gradle Plugin Portal](https://plugins.gradle.org/plugin/xyz.jpenilla.run-paper/3.1.0) และ [Paper Project Setup](https://docs.papermc.io/paper/dev/project-setup/)

### Step 2: ทำ Plugin ตัวอย่างกันสักตัว

คราวนี้มาทำ Plugin ตัวเล็ก ๆ กัน เราจะเพิ่มคำสั่ง `/hotdemo` ให้แสดงข้อความพร้อมตัวนับจำนวนครั้งที่เรียกคำสั่ง จุดประสงค์คือจะได้เห็นชัด ๆ ว่า หลังเปลี่ยนโค้ดแล้วข้อความเปลี่ยนจริงไหม และตัวนับที่อยู่ในหน่วยความจำยังนับต่อจากเดิมหรือเปล่า

`src/main/java/com/smilekrub/demo/HotSwapPlugin.java`

```java
package com.smilekrub.demo;

import org.bukkit.command.Command;
import org.bukkit.command.CommandSender;
import org.bukkit.plugin.java.JavaPlugin;

public final class HotSwapPlugin extends JavaPlugin {

    private int count = 0;

    @Override
    public void onEnable() {
        getLogger().info("SmileKrub HotSwap demo enabled!");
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
}
```

`src/main/resources/plugin.yml`

```yaml
name: SmileKrubHotSwapDemo
version: '1.0.0'
main: com.smilekrub.demo.HotSwapPlugin
api-version: '26.3'
commands:
  hotdemo:
    description: Test JVM HotSwap
    usage: /hotdemo
```

ตัวอย่างนี้เลือกใช้ `plugin.yml` แบบ Bukkit-compatible ซึ่ง Paper รองรับอยู่แล้ว ส่วน `paper-plugin.yml` เป็นอีกระบบหนึ่งและมีวิธีลงทะเบียนคำสั่งต่างออกไป สำหรับเดโมเล็ก ๆ นี้ใช้ `plugin.yml` จะตรงไปตรงมาที่สุด

### Step 3: เปิด Paper Server พร้อม JDWP

บน macOS/Linux:

```bash
./gradlew runServer
```

บน Windows:

```powershell
.\gradlew.bat runServer
```

ถ้าเปิด Server ครั้งแรกแล้วมันยังไม่ยอมเริ่ม ให้ลองดูไฟล์ `eula.txt` ในโฟลเดอร์ของ Development Server ก่อนนะครับ ต้องยอมรับ Minecraft EULA โดยแก้ค่าตามเงื่อนไขที่ระบุไว้ แล้วค่อยเปิด Server อีกครั้ง

ถ้าไม่ได้ใช้ `run-paper` ก็เปิด Paper JAR ที่ติดตั้ง Plugin ไว้แล้วด้วยคำสั่ง Java โดยตรงได้เหมือนกัน:

```bash
java -agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=127.0.0.1:5005 -jar paper.jar --nogui
```

อย่าลืมเปลี่ยน `paper.jar` ให้เป็นชื่อไฟล์ Server ที่ใช้อยู่จริงด้วย

| JDWP Parameter | ความหมาย |
| --- | --- |
| `transport=dt_socket` | ใช้ Socket สำหรับการสื่อสารกับ Debugger |
| `server=y` | JVM รอรับการเชื่อมต่อจาก Debugger |
| `suspend=n` | Server เริ่มทำงานโดยไม่รอ Debugger |
| `address=127.0.0.1:5005` | เปิด Debug Port สำหรับการเชื่อมต่อภายในเครื่อง |

ถ้าตั้งค่าถูกต้อง ตอนเปิด Server จะเห็นข้อความประมาณนี้ใน Console:

```text
Listening for transport dt_socket at address: 5005
```

> **Security:** ใช้ Debug Port บน Development Server เท่านั้น อย่าเปิด JDWP สู่ Internet ด้วย `address=*:5005` เนื่องจากผู้ที่เข้าถึง Debugger สามารถตรวจสอบและควบคุม JVM ได้ หากจำเป็นต้อง Debug ข้ามเครื่อง ให้ใช้ช่องทางเชื่อมต่อส่วนตัวที่ได้รับอนุญาต เช่น SSH tunnel และคงการ bind ไว้ที่ loopback

### Step 4: ให้ IntelliJ IDEA ต่อเข้ากับ Server

1. ไปที่ `Run > Edit Configurations...`
2. กดเครื่องหมาย `+` แล้วเลือก `Remote JVM Debug`
3. ตั้งชื่อ Configuration ว่า `Paper Debug`
4. เลือกโหมด Attach แล้วใส่ Host เป็น `localhost` และ Port เป็น `5005`
5. ถ้า IDE ให้เลือก Module หรือ Classpath ให้เลือก Module ของ Plugin
6. กด Apply แล้วกด OK
7. ตอนที่ Paper Server กำลังทำงานอยู่ ให้เลือก `Paper Debug` แล้วกดปุ่ม Debug ได้เลย

ถ้าต่อสำเร็จ IntelliJ IDEA จะเปิด Debug Session ที่เชื่อมกับ JVM ของ Paper Server ตัวเดิมอยู่ ไม่ได้เปิด Server ตัวใหม่ขึ้นมาอีกตัว ตรงนี้สำคัญมาก เพราะเราต้องการ Debug Server ที่กำลังรัน Plugin ของเราจริง ๆ

ถ้าอยากดูภาพประกอบการตั้งค่า ลองเปิด [PaperMC – Debugging your plugin](https://docs.papermc.io/paper/dev/debugging/#setting-up-the-debugger) ได้เลย

### Step 5: ตั้งค่า HotSwap ใน IntelliJ IDEA

ต่อไปเข้าไปที่เมนูนี้:

```text
Settings
└── Build, Execution, Deployment
    └── Debugger
        └── HotSwap
```

ตั้งค่าประมาณนี้:

| Setting | Value |
| --- | --- |
| Build project before reloading classes | Enabled |
| Reload classes after compilation | Always |
| Suggest HotSwap in the editor when code is modified | Enabled (ถ้ามีในเวอร์ชันที่ใช้) |

พอแก้โค้ดเสร็จแล้ว เราสั่งให้ IntelliJ ส่ง Class ใหม่เข้าไปที่ Server ได้หลายทาง เลือกใช้วิธีใดวิธีหนึ่งได้เลย:

- กด `Apply HotSwap` ที่ปรากฏใน Editor
- ใช้ `Run > Debugging Actions > Reload Changed Classes`
- สั่ง `Build > Build Project` แล้วให้ Debugger โหลด Class หลัง Compile สำเร็จ

ถ้าอยากให้ Build อัตโนมัติทุกครั้งที่ Save ไฟล์ ลองเปิด `Settings > Tools > Actions on Save > Build project` และดูการตั้งค่า Auto-make ขณะ Application ทำงานใน Advanced Settings เพิ่มด้วย ชื่อเมนูอาจต่างกันนิดหน่อยตามเวอร์ชัน IntelliJ IDEA และการตั้งค่าให้ Gradle เป็นตัว Build

แนะนำว่าอย่าเพิ่งเปิด Auto-build ตั้งแต่แรก ลองกด Apply HotSwap เองก่อนสักครั้ง เพื่อเช็กว่าต่อ Debugger ถูกตัวและ Compile ผ่านจริง พอทุกอย่างทำงานแล้วค่อยเปิด Auto-build ก็ยังไม่สาย และจำไว้ว่าการเลือก `Always` อย่างเดียวไม่ได้แปลว่า Source Code จะถูก Compile ทุกครั้งที่กด Save

ดูรายละเอียดเพิ่มเติมได้ที่ [JetBrains – HotSwap in IntelliJ IDEA](https://support.jetbrains.com/hc/en-us/articles/40251995302034-HotSwap-in-IntelliJ-IDEA) และ [Automatic reload](https://support.jetbrains.com/hc/en-us/articles/40248722309650-How-to-automatically-reload-changed-classes-in-IDEA)

## 5. มาลองเปลี่ยนโค้ดโดยไม่ต้องออกจากเกมกัน

ถึงเวลาลองของแล้ว! เปิด Minecraft Java Edition เวอร์ชัน 26.3 แล้วเข้า Development Server ที่ `localhost` ได้เลย จำไว้นิดหนึ่งว่าพอร์ตเกมปกติคือ 25565 ส่วนพอร์ต 5005 เป็นพอร์ตสำหรับ Debugger ไม่ใช่พอร์ตเข้าเกม

ลองพิมพ์ `/hotdemo` ในแชตสองครั้ง เราควรเห็นข้อความประมาณนี้:

```text
Version 1 | Count: 1
Version 1 | Count: 2
```

ทีนี้กลับไปที่ IntelliJ แล้วแก้แค่บรรทัดที่ส่งข้อความใน `onCommand()` จากเดิมเป็นข้อความใหม่:

```java
sender.sendMessage("Version 2 - HotSwap! | Count: " + count);
```

กด Apply HotSwap หรือเลือก Reload Changed Classes ใน IntelliJ IDEA รอให้ Compile และ Redefine เสร็จ จากนั้นกลับเข้าเกมได้เลย ไม่ต้อง Disconnect หรือเข้า Server ใหม่ แล้วลองพิมพ์ `/hotdemo` อีกครั้ง

ถ้าทุกอย่างทำงานตามที่ตั้งใจไว้ รอบนี้ข้อความควรเปลี่ยนเป็น:

```text
Version 2 - HotSwap! | Count: 3
```

ถ้าได้ผลแบบนี้ ก็ถือว่าเราเห็นจุดสำคัญอยู่ 2 อย่าง:

1. **Code Replacement:** ข้อความเปลี่ยนจาก Version 1 เป็น Version 2 ทั้งที่ Server ยังเปิดอยู่
2. **State Preservation:** ตัวนับยังต่อจาก 2 เป็น 3 ไม่ได้กลับไปเริ่มที่ 1 ใหม่

ที่เลือกใช้คำสั่ง `/hotdemo` แทน PlayerJoinEvent ก็เพราะเราทดสอบซ้ำได้ง่ายกว่า ไม่ต้องออกจากเกมแล้วเข้าใหม่เพื่อให้ Event ทำงานอีกรอบ

<!-- จุดสำหรับเพิ่ม GIF หรือวิดีโอที่บันทึกจากการทดลองจริง: IDE แก้โค้ด → Apply HotSwap → /hotdemo ในเกม -->

> หมายเหตุ: Console และข้อความในเกมด้านบนเป็นผลลัพธ์ที่คาดหวังจากตัวอย่าง ไม่ใช่ผลการทดลองที่วัดจากการรัน Server จริง

## 6. Standard HotSwap รองรับอะไร และไม่รองรับอะไรบ้าง?

หัวข้อนี้เป็นส่วนสำคัญที่สุดของบทความเลยครับ เพราะคำว่า HotSwap อาจทำให้เข้าใจว่าแก้อะไรก็ได้โดยไม่ต้อง Restart แต่ถ้าเราใช้ Standard JVM HotSwap ผ่าน IntelliJ IDEA ขอบเขตจริง ๆ จะค่อนข้างชัด: **รองรับการแก้เนื้อหาภายใน Method เดิม แต่ไม่รองรับการเปลี่ยนโครงสร้าง Class**

| สิ่งที่แก้ | Standard JVM HotSwap | หมายเหตุ |
| --- | --- | --- |
| เปลี่ยนข้อความหรือค่าคงที่ใน Method เดิม | **รองรับ** | เช่น เปลี่ยนข้อความตอบกลับใน `/hotdemo` |
| แก้เงื่อนไข `if/else` หรือ Logic ใน Method เดิม | **รองรับ** | ต้อง Compile แล้ว Reload Class ผ่าน Debugger |
| แก้โค้ดใน Method ของ Listener ที่ลงทะเบียนอยู่แล้ว | **รองรับ** | การเรียก Method ครั้งถัดไปจะใช้โค้ดใหม่ หลัง Frame เก่าออกจาก Call Stack |
| เพิ่ม / ลบ Method | **ไม่รองรับ** | เป็นการเปลี่ยนโครงสร้าง Class |
| เพิ่ม / ลบ Field | **ไม่รองรับ** | รวมถึง Field แบบ Static |
| เปลี่ยน Method Signature หรือ Return Type | **ไม่รองรับ** | ต้องใช้ Enhanced HotSwap หรือ Restart |
| เปลี่ยน Superclass / Interface หรือโครงสร้าง Class | **ไม่รองรับ** | เป็นการเปลี่ยน Class Schema |
| เพิ่ม Lambda หรือ Anonymous Class ที่ทำให้เกิด Class Structure ใหม่ | **ไม่รองรับในกรณีที่โครงสร้างเปลี่ยน** | แม้โค้ดที่เราแก้จะดูเหมือนอยู่ใน Method เดิมก็ตาม |
| แก้ `plugin.yml` | **ไม่รองรับ** | ไฟล์นี้ไม่ใช่ Bytecode ของ Class และถูกอ่านตอนโหลด Plugin |
| แก้ `config.yml` | **ไม่ Reload ให้อัตโนมัติ** | ต้องสั่ง Reload Config และอัปเดตค่าที่ Plugin ใช้เอง |
| เพิ่ม Listener หรือ Scheduler Task ใหม่ | **ไม่ทำให้อัตโนมัติ** | ต้องมีโค้ดลงทะเบียน Listener/Task และสั่งให้โค้ดส่วนนั้นทำงาน |
| เรียก `onEnable()` / `onDisable()` ใหม่ | **ไม่ทำให้อัตโนมัติ** | HotSwap ไม่ได้เริ่ม Plugin Lifecycle ใหม่ |
| เปลี่ยน Dependency หรือไฟล์ JAR ที่โหลดแล้ว | **ไม่รองรับ** | โดยทั่วไปให้ Build และ Restart เพื่อโหลด Dependency ใหม่ |

มีข้อควรจำอีกอย่าง: ถ้า Method ที่เราแก้กำลังทำงานค้างอยู่บน Call Stack โค้ดใหม่จะยังไม่แทนที่การทำงานของ Method รอบนั้นทันที ต้องรอให้ Method เดิมจบก่อน การเรียกครั้งถัดไปจึงจะใช้ Method Body เวอร์ชันใหม่

### แล้ว Listener กับ Scheduler ล่ะ?

แยกเป็นสองกรณีครับ:

- ถ้า Listener ถูก Register ไว้แล้ว และเราแค่แก้ Method Body ของ Event Handler เดิม การเรียก Handler ในครั้งถัดไปสามารถใช้โค้ดใหม่ได้
- ถ้าเราเพิ่ม Listener ตัวใหม่ เพิ่ม Scheduler Task ใหม่ หรือแก้ขั้นตอน Register ให้มีรายการใหม่ HotSwap จะไม่ย้อนกลับไปเรียก `onEnable()` เพื่อ Register ให้เอง เราต้องมีวิธีเรียกขั้นตอน Register นั้นอย่างชัดเจน หรือ Restart Plugin/Server ตามความเหมาะสม

### แล้ว `config.yml` ล่ะ?

ไฟล์ Config ไม่ใช่ Java Class ดังนั้น Standard HotSwap ไม่ได้ Reload ไฟล์นี้ให้เอง ถ้าต้องการ Reload ให้เขียนคำสั่งหรือกลไกของ Plugin เอง เช่น เรียก `reloadConfig()` แล้วอ่านค่าใหม่ พร้อมอัปเดตค่าที่เก็บ Cache ไว้ใน Object อื่น ๆ ด้วย การเรียก `reloadConfig()` อย่างเดียวอาจยังไม่พอ ถ้า Plugin อ่านค่าไปเก็บไว้ในตัวแปรตั้งแต่ตอน `onEnable()`

ข้อจำกัดเหล่านี้อ้างอิงจาก [JetBrains – HotSwap limitations](https://www.jetbrains.com/help/idea/altering-the-program-s-execution-flow.html#hotswap-limitations) และ [HotSwap in IntelliJ IDEA](https://support.jetbrains.com/hc/en-us/articles/40251995302034-HotSwap-in-IntelliJ-IDEA)

## 7. ถ้าอยากแก้โครงสร้าง Class ด้วย: Enhanced HotSwap

ถ้าเราแก้แค่ Logic หรือข้อความข้างใน Method เดิม **Standard HotSwap ก็เพียงพอแล้ว** ไม่ต้องติดตั้ง JBR หรือ HotswapAgent เพิ่ม

แต่ถ้าอยากเพิ่มหรือลบ Method, Field หรือ Class ระหว่างที่ Server ยังทำงานอยู่ เราต้องใช้ **Enhanced Class Redefinition** ซึ่งต้องมี Runtime ที่รองรับ และอาจใช้ HotswapAgent ช่วยจัดการส่วนที่เกี่ยวกับ Framework หรือ Resource ด้วย

ขอแยกหน้าที่ของแต่ละส่วนให้ชัดก่อน:

- **JBR ที่เปิด Enhanced Class Redefinition หรือ DCEVM:** เป็น Runtime ที่เพิ่มความสามารถให้ JVM เปลี่ยนโครงสร้าง Class ได้มากกว่า Standard HotSwap เลือกใช้ Runtime ที่รองรับอย่างใดอย่างหนึ่ง ไม่ได้หมายความว่าต้องติดตั้ง JBR และ DCEVM ซ้อนกันทุกกรณี
- **HotswapAgent:** เป็น Agent ที่ช่วยประสานการ Reload ในระดับ Framework และ Resource รวมถึงมี Plugin สำหรับ Framework บางชนิด ตัว Agent ไม่ได้ทำให้ Standard JVM เปลี่ยนโครงสร้าง Class ได้ด้วยตัวเอง ต้องใช้คู่กับ Runtime ที่รองรับ Enhanced Class Redefinition
- **IntelliJ IDEA:** ยังใช้เป็น Debugger เพื่อสั่ง Reload Class ได้ แต่ต้องตรวจสอบให้แน่ใจว่า Paper Server รันด้วย Runtime ที่ตั้งค่า Enhanced HotSwap ไว้จริง

### Enhanced HotSwap รองรับอะไรบ้าง?

ตามเอกสารของ HotswapAgent เมื่อใช้ร่วมกับ Runtime ที่รองรับ Enhanced Class Redefinition เช่น JBR หรือ DCEVM จะรองรับการเปลี่ยนแปลงได้มากกว่า Standard HotSwap ดังนี้

| สิ่งที่แก้ | Standard JVM HotSwap | Enhanced Runtime + HotswapAgent |
| --- | --- | --- |
| แก้ Method Body | **รองรับ** | **รองรับ** |
| เพิ่ม / ลบ / แก้ Method | **ไม่รองรับ** | **รองรับ** |
| เพิ่ม / ลบ / แก้ Field | **ไม่รองรับ** | **รองรับ** |
| เพิ่ม / ลบ Class รวมถึง Anonymous Class | **ไม่รองรับ** | **รองรับ** |
| เพิ่ม / ลบ Enum Values | **ไม่รองรับ** | **รองรับ** |
| จัดการ Static Member และ Initialization | **มีข้อจำกัด** | **HotswapAgent ช่วยจัดการ** |
| เปลี่ยน Class Hierarchy เช่น เปลี่ยน Superclass | **ไม่รองรับ** | **ไม่รองรับ** |
| Reload `plugin.yml` และ Plugin Lifecycle ของ Paper อัตโนมัติ | **ไม่รองรับ** | **ไม่รับประกัน / ต้องจัดการเอง** |

คำว่า “รองรับ” ในคอลัมน์ Enhanced หมายถึงความสามารถที่ HotswapAgent ระบุไว้สำหรับ Runtime ที่รองรับ Enhanced Class Redefinition ไม่ได้แปลว่าการเปลี่ยนแปลงทุกแบบจะปลอดปัญหากับทุก Paper Plugin หรือทุกเวอร์ชันของ Java เสมอไป ต้องใช้ JBR/DCEVM และ Agent รุ่นที่เข้ากันได้ รวมถึงทดสอบกับ Plugin ของเราจริง ๆ

**ข้อจำกัดสำคัญ:** การเปลี่ยน Class Hierarchy เช่น เปลี่ยน Superclass หรือเอา Interface ออก ยังเป็นข้อจำกัดที่เอกสาร HotswapAgent ระบุไว้ ส่วนการ Reload Framework/Resource จะทำงานได้เฉพาะส่วนที่ Agent มี Plugin หรือ Configuration รองรับ ไม่ได้หมายความว่า Paper จะ Register Listener, Scheduler หรือเรียก `onEnable()` ให้ใหม่โดยอัตโนมัติ

### ถ้าจะใช้กับ Paper 26.3 / Java 25 ต้องตั้งค่ายังไง?

สำหรับตัวอย่างในบทความที่ใช้ Java 25 ให้เลือก JBR 25 ที่ HotswapAgent ระบุว่ารองรับ แล้วทำตาม Quick Start ของ HotswapAgent สำหรับ JDK 17 ขึ้นไป โดยไม่ต้องติดตั้ง DCEVM แยกซ้อนเข้าไปอีกตามปกติ

1. ดาวน์โหลด JBR 25 ที่เหมาะกับระบบปฏิบัติการจาก [JetBrains Runtime Releases](https://github.com/JetBrains/JetBrainsRuntime/releases)
2. ดาวน์โหลด HotswapAgent รุ่นที่เข้ากันได้จาก [HotswapAgent Releases](https://github.com/HotswapProjects/HotswapAgent/releases)
3. นำไฟล์ Agent ไปวางที่ `<JBR_HOME>/lib/hotswap/hotswap-agent.jar` โดยใช้ชื่อ `hotswap-agent.jar` ตามที่เอกสารกำหนด
4. ตั้งให้ Gradle `runServer` ใช้ JBR 25 เป็น Java Launcher
5. เพิ่ม JVM options สำหรับ Enhanced Redefinition, HotswapAgent และ JDWP
6. Restart Development Server หนึ่งครั้งเพื่อให้ Server เริ่มทำงานด้วย Runtime และ Agent ชุดใหม่ แล้วค่อย Attach IntelliJ Debugger

ตัวอย่าง JVM options:

```text
-XX:+AllowEnhancedClassRedefinition
-XX:HotswapAgent=fatjar
-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=127.0.0.1:5005
```

ตัวอย่างการตั้งค่าใน `build.gradle.kts`:

```kotlin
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
}
```

ตรวจสอบว่า Gradle มองเห็น JBR Toolchain แล้วหรือยัง:

```bash
./gradlew -q javaToolchains
```

บน Windows ใช้ `gradlew.bat -q javaToolchains`

> **เรื่อง DCEVM:** DCEVM เป็นอีกแนวทาง/Runtime ที่ใช้ทำ Enhanced Class Redefinition ไม่ใช่ชื่อของ HotswapAgent และไม่ใช่สิ่งที่ต้องติดตั้งเพิ่มคู่กับ JBR ทุกกรณี เอกสาร JetBrains สำหรับการตั้งค่า DCEVM ใน IntelliJ ระบุ JBR 17/21 ส่วนหน้า HotswapAgent ปัจจุบันระบุ Quick Start สำหรับ JBR 17, 21 และ 25 ดังนั้นถ้าใช้ Paper 26.3 / Java 25 ให้ยึดคู่มือ HotswapAgent สำหรับ JBR 25 และตรวจสอบ Release ที่เลือกเป็นหลัก

สำหรับ Paper Plugin ทั่วไป ผมแนะนำให้เริ่มจาก Standard HotSwap ก่อนครับ Enhanced HotSwap เหมาะกับกรณีที่ต้องเปลี่ยนโครงสร้าง Class จริง ๆ และควรทดลองบน Development Server แยกจาก Production เสมอ

อ่านเพิ่มเติม: [HotswapAgent – Features and JBR setup](https://hotswapagent.org/), [HotswapAgent – Quick Start JDK 17+](https://hotswapagent.org/mydoc_quickstart-jdk17.html), [JetBrains – DCEVM setup](https://support.jetbrains.com/hc/en-us/articles/40254848823314-How-to-use-Dynamic-Code-Evolution-VM-DCEVM-in-IntelliJ-Java-debugger)

## 8. ถ้าเจอปัญหา ลองเช็กตรงนี้ก่อน

| ปัญหา | สิ่งที่ควรตรวจสอบ |
| --- | --- |
| Connection refused | Paper Server เปิดอยู่หรือไม่, JDWP argument ถูกส่งให้ JVM ของ Server หรือไม่, Host/Port ตรงกันหรือไม่ |
| Port already in use | มี JVM อื่นใช้พอร์ต 5005 อยู่หรือไม่ หรือกำหนดพอร์ตใหม่ให้ตรงกันทั้ง Server และ IDE |
| Loaded classes are up to date. Nothing to reload. | Compile โค้ดแล้วหรือยัง, เปิด Build before reloading หรือไม่, IDE ผูกกับ Module ที่ถูกต้องหรือไม่ |
| Scheme change / Operation not supported | ตรวจสอบว่ามีการเพิ่ม Field, Method หรือเปลี่ยน Signature ที่ JVM ไม่รองรับหรือไม่ |
| HotSwap สำเร็จแต่โค้ดยังเหมือนเดิม | เรียก Method ใหม่อีกครั้ง, ตรวจสอบ Class Loader, Artifact ที่ใช้เปิด Server และ mappings ให้ตรงกัน |
| `Unrecognized VM option 'AllowEnhancedClassRedefinition'` | ตรวจสอบว่า Server ใช้ JBR Build ที่รองรับ ไม่ใช่ JDK มาตรฐาน |
| Auto HotSwap ไม่ทำงาน | ตรวจสอบ Auto-build และตั้ง Reload classes after compilation เป็น Always; โหมด Ask อาจข้าม Background Build |
| Server หยุด Tick ขณะ Debug | หากหยุดที่ Breakpoint นาน Paper Watchdog หรือ Client Timeout อาจทำงาน |

ถ้าจำเป็นต้องหยุด Server ค้างไว้ที่ Breakpoint นาน ๆ PaperMC มี JVM option `-Ddisable.watchdog=true` ให้ใช้กับ Development Server ได้ แต่ไม่ควรเปิดบน Production นะครับ เพราะ Watchdog มีไว้ตรวจจับ Server ที่ค้างจริง และถึงปิด Watchdog ไปก็ไม่ได้ช่วยป้องกัน Client Timeout ได้ทุกกรณี

ถ้า Plugin ของเราใช้ NMS หรือมีขั้นตอน remap, shading หรือ obfuscation เข้ามาเกี่ยวข้อง ต้องเช็กให้ดีว่า Class ที่ IDE Compile ออกมาตรงกับ Class ที่ Server โหลดจริงหรือเปล่า ส่วนใครใช้ paperweight-userdev กับ Paper ลองอ่าน [เอกสาร userdev](https://docs.papermc.io/paper/dev/userdev/) และเลือก Mojang-mapped artifact ให้ตรงกับเวอร์ชันที่ใช้อยู่

## 9. แล้วเอา HotSwap ไปใช้บน Production ได้ไหม?

ส่วนตัวไม่แนะนำให้ใช้ Debugger จาก Development Workflow ไป Deploy Plugin บน Production Server ครับ เพราะ HotSwap เปลี่ยนโค้ดที่กำลังทำงานอยู่ใน JVM เท่านั้น ไม่ได้แก้ไฟล์ JAR ที่ Server จะใช้ตอนเปิดครั้งถัดไป แถมยังมีโอกาสทำให้สถานะในหน่วยความจำกับโค้ดเวอร์ชันใหม่ไม่ตรงกันด้วย

วิธีที่ปลอดภัยกว่าคือใช้ HotSwap ตอนพัฒนาและทดสอบ ส่วนตอนอัปเดต Production ให้ Build, Test, สำรองข้อมูลตามความเหมาะสม แล้วค่อย Deploy JAR และ Restart ตามแผนที่เตรียมไว้

แต่ถ้าสิ่งที่อยากเปลี่ยนมีแค่ข้อความ ราคา หรือค่าตั้งต่าง ๆ ระหว่างที่ Production ยังเปิดอยู่ อาจออกแบบระบบ Configuration Reload ใน Plugin เอง เช่น เรียก `reloadConfig()` แล้วตรวจสอบก่อนนำค่าใหม่ไปใช้ แบบนี้เหมาะกว่าการเปิด Debugger เข้าไปแก้โค้ดบน Production

## 10. สรุปแล้วอะไร Support จริง และควรเลือกแบบไหนดี?

ถ้าจะจำแค่ตารางเดียวจากบทความนี้ ให้ดูตารางนี้ครับ โดยแยกให้ชัดว่าอะไรทำได้ด้วย Standard JVM, อะไรต้องใช้ Enhanced Runtime และอะไรไม่ใช่งานของ HotSwap เลย

| งานที่ต้องการทำ | Standard JVM HotSwap | Enhanced Runtime + HotswapAgent | วิธีที่ควรใช้ |
| --- | --- | --- | --- |
| แก้ Logic / ข้อความใน Method เดิม | **รองรับ** | **รองรับ** | เริ่มจาก Standard HotSwap |
| แก้ Method Body ของ Listener ที่ Register อยู่แล้ว | **รองรับ** | **รองรับ** | Standard HotSwap ได้ ถ้าเป็น Method เดิม |
| เพิ่ม / ลบ Method หรือ Field | **ไม่รองรับ** | **รองรับ** | Enhanced HotSwap และต้องตรวจ Compatibility |
| เพิ่ม / ลบ Class หรือ Enum Values | **ไม่รองรับ** | **รองรับ** | Enhanced HotSwap และต้องตรวจ Compatibility |
| เปลี่ยน Superclass / Class Hierarchy | **ไม่รองรับ** | **ไม่รองรับ** | ปรับโครงสร้างแล้ว Restart |
| เปลี่ยน `plugin.yml` / Metadata | **ไม่รองรับ** | **ไม่รองรับ** | Build Plugin ใหม่และ Restart/โหลด Plugin ใหม่อย่างถูกต้อง |
| เปลี่ยน `config.yml` | **ไม่ Reload เอง** | **ไม่ Reload เองโดยอัตโนมัติ** | เขียน Config Reload ใน Plugin เช่น `reloadConfig()` พร้อมอัปเดตค่าที่ Cache ไว้ |
| เพิ่ม Listener หรือ Scheduler ใหม่ | **ไม่ Register เอง** | **ไม่ Register เอง** | เรียกขั้นตอน Register อย่างชัดเจน หรือ Restart ตามความเหมาะสม |
| ให้ `onEnable()` ทำงานใหม่ | **ไม่ทำให้เอง** | **ไม่ทำให้เอง** | ต้องจัดการ Lifecycle เอง หรือ Restart |
| เปลี่ยน Dependency / Library ที่โหลดแล้ว | **ไม่รองรับ** | **ไม่รับประกัน** | Build และ Restart เพื่อให้โหลด Dependency ชุดใหม่ |

### ถ้าเพิ่งเริ่ม ลองตามนี้ก่อน

1. **แก้โค้ดใน Method เดิม:** ใช้ Standard JVM HotSwap ผ่าน IntelliJ IDEA ได้เลย นี่คือกรณีที่รองรับชัดเจนที่สุด
2. **เพิ่ม Method หรือ Field:** ต้องเปลี่ยนไปใช้ Enhanced Runtime ที่รองรับ เช่น JBR ที่เปิด Enhanced Class Redefinition หรือ DCEVM พร้อม HotswapAgent
3. **เปลี่ยน `plugin.yml`, Dependency หรือ Plugin Lifecycle:** อย่าคาดหวังว่า HotSwap จะจัดการให้ ใช้ขั้นตอน Build/Restart หรือเขียนระบบ Reload เฉพาะส่วนแทน
4. **เปลี่ยน Config:** เขียนคำสั่ง Reload Config ของ Plugin เอง และอย่าลืมอัปเดตค่าที่ Plugin อ่านไปเก็บไว้ในหน่วยความจำแล้ว
5. **ใช้ใน Development เท่านั้น:** แยก Development Server กับ Production Server และอย่าเปิด JDWP ให้คนภายนอกเข้าถึง

### Checklist ก่อนลอง

- [ ] Paper Server ใช้ Java เวอร์ชันที่ตรงกับ Paper รุ่นนั้น
- [ ] เปิด JDWP บน `127.0.0.1` และใช้พอร์ตเดียวกับ IntelliJ IDEA
- [ ] IntelliJ IDEA Attach กับ JVM ของ Paper Server ตัวที่ต้องการแก้ไข
- [ ] Compile Source Code ใหม่ก่อนสั่ง Reload Changed Classes
- [ ] ถ้าใช้ Standard HotSwap ให้แก้เฉพาะ Method Body ของ Class เดิม
- [ ] ถ้าเพิ่ม Method/Field ให้ใช้ Enhanced Runtime ที่รองรับและตรวจ Log ของ Agent
- [ ] อย่าคาดหวังให้ `plugin.yml`, Config, Listener registration หรือ `onEnable()` Reload เอง
- [ ] ทดลองบน Development Server ก่อนนำแนวทางไปใช้ใน Workflow จริง

## 11. ส่งท้าย: ไม่ต้อง Restart ทุกครั้งก็ได้ แต่ไม่ใช่ทุกอย่างจะ HotSwap ได้

สรุปง่าย ๆ คือ เราสามารถทำให้การพัฒนา Minecraft Plugin ลื่นขึ้นได้ด้วย JVM HotSwap และ PaperMC เองก็มีเอกสารพูดถึงการใช้ HotSwap กับ Plugin ไว้โดยตรง

ถ้าอยากลองเริ่มต้น ก็แค่เปิด Paper Server พร้อม JDWP ต่อ IntelliJ IDEA Debugger เข้ากับ Server แล้ว Compile Class ที่แก้ไข จากนั้นสั่ง Reload Changed Classes ในกรณีที่ JVM รองรับ โค้ดใหม่ก็จะถูกนำไปใช้ได้โดยไม่ต้อง Restart Server

ถ้าแก้แค่โค้ดข้างใน Method เดิม Standard HotSwap ก็มักจะเพียงพอแล้ว แต่ถ้าจะเปลี่ยนโครงสร้าง Class ค่อยพิจารณา Enhanced HotSwap ซึ่งตั้งค่ายุ่งยากและมีข้อจำกัดเพิ่มขึ้น ส่วน `plugin.yml`, Dependency หรือ Plugin Lifecycle ยังต้องจัดการด้วยวิธีอื่น หรือ Restart Server ตามความเหมาะสม

สุดท้ายแล้ว HotSwap ไม่ได้มีไว้เพื่อบอกลา Restart Server ไปตลอดกาล แต่ช่วยลดรอบ Restart ที่ไม่จำเป็นระหว่างพัฒนา ทำให้เราแก้โค้ด ลองผล แล้วกลับไปพัฒนาต่อได้ไวขึ้น แค่นี้ก็ช่วยให้การทำ Plugin สนุกและต่อเนื่องกว่าเดิมเยอะแล้ว

## 12. References

ลิงก์ด้านล่างเป็นเอกสารที่ใช้ประกอบบทความและสำหรับอ่านต่อ (อ้างอิง ณ 20 ธันวาคม 2026; Paper 26.3 Build #277 Stable):

1. [PaperMC — Paper Downloads (26.3 Build #277 Stable)](https://papermc.io/downloads/paper)
2. [PaperMC — Minecraft internals: Mojang-mapped servers](https://docs.papermc.io/paper/dev/internals/#mojang-mapped-servers)
3. [PaperMC — Debugging your plugin](https://docs.papermc.io/paper/dev/debugging/)
4. [PaperMC — Project setup](https://docs.papermc.io/paper/dev/project-setup/)
5. [PaperMC — Getting started (Java compatibility)](https://docs.papermc.io/paper/getting-started/)
6. [PaperMC — Commands](https://docs.papermc.io/paper/reference/commands/)
7. [PaperMC — Lifecycle API](https://docs.papermc.io/paper/dev/lifecycle/)
8. [PaperMC — plugin.yml](https://docs.papermc.io/paper/dev/plugin-yml/)
9. [PaperMC — paperweight-userdev](https://docs.papermc.io/paper/dev/userdev/)
10. [JetBrains — HotSwap in IntelliJ IDEA](https://support.jetbrains.com/hc/en-us/articles/40251995302034-HotSwap-in-IntelliJ-IDEA)
11. [JetBrains — Alter the program's execution flow](https://www.jetbrains.com/help/idea/altering-the-program-s-execution-flow.html)
12. [JetBrains — JetBrains Runtime](https://github.com/JetBrains/JetBrainsRuntime)
13. [jpenilla — run-task](https://github.com/jpenilla/run-task)
14. [Gradle Plugin Portal — run-paper 3.1.0](https://plugins.gradle.org/plugin/xyz.jpenilla.run-paper/3.1.0)
15. [Oracle — JVM Tool Interface (Java 21)](https://docs.oracle.com/en/java/javase/21/docs/specs/jvmti.html)
16. [Oracle — Java Debug Wire Protocol (Java 21)](https://docs.oracle.com/en/java/javase/21/docs/specs/jdwp/jdwp-protocol.html)
17. [Oracle — JDI VirtualMachine (Java 21)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.jdi/com/sun/jdi/VirtualMachine.html)
18. [JetBrains — DCEVM setup in IntelliJ](https://support.jetbrains.com/hc/en-us/articles/40254848823314-How-to-use-Dynamic-Code-Evolution-VM-DCEVM-in-IntelliJ-Java-debugger)
19. [HotswapProjects — Hotswap Agent](https://github.com/HotswapProjects/HotswapAgent)
20. [HotswapAgent — Supported changes and JBR versions](https://hotswapagent.org/)
21. [HotswapAgent — Quick Start JDK 17+](https://hotswapagent.org/mydoc_quickstart-jdk17.html)
22. [jpenilla — Run Tasks and Java toolchains](https://github.com/jpenilla/run-task/wiki/Run-Tasks)

---

*หมายเหตุ: บทความนี้เน้นเล่าแนวคิดและแนะนำวิธีตั้งค่า ส่วนข้อความในเกมเป็นตัวอย่างผลลัพธ์ที่คาดหวัง ไม่ใช่ผลทดสอบ End-to-End บน Paper 26.3 ที่รันยืนยันแล้ว ก่อนนำไปทำตามหรือเผยแพร่ อย่าลืมเช็กเวอร์ชัน Paper, Java, Gradle และ IntelliJ IDEA ให้ตรงกับเครื่องที่ใช้งานด้วยนะครับ*
