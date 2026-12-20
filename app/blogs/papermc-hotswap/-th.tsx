import { Info, Lightbulb, ShieldAlert, TriangleAlert } from 'lucide-react'
import BlogDiagram from '@/components/blog/BlogDiagram'
import {
  BlogCallout,
  BlogCode,
  BlogLead,
  BlogLink,
  BlogList,
  BlogParagraph,
  BlogSection,
  BlogSubheading,
  BlogTable,
  Code,
} from '@/components/blog/blocks'
import {
  BUILD_GRADLE,
  DIAGRAMS,
  ENHANCED_GRADLE,
  ENHANCED_JVM_OPTIONS,
  INTELLIJ_HOTSWAP_PATH,
  JAVA_JAR_COMMAND,
  LINKS,
  PLUGIN_JAVA,
  PLUGIN_YML,
  PROJECT_TREE,
  SETTINGS_GRADLE,
  b,
  no,
  partial,
  yes,
} from './-shared'

export default function PaperHotSwapTh() {
  const D = DIAGRAMS.th
  return (
    <>
      <BlogSection>
        <BlogLead>
          ใครเคยทำ Minecraft Plugin ด้วย PaperMC น่าจะคุ้นกับลูปนี้ดี แก้โค้ดไปบรรทัดเดียว แล้วก็ต้อง Build, เอา JAR
          ไปวาง, Restart Server แล้วค่อยเข้าเกมไปลองใหม่
        </BlogLead>
        <BlogParagraph>
          รอบแรก ๆ ก็ยังไหวอยู่นะ แต่พอต้องวนแบบนี้หลาย ๆ รอบเข้า จังหวะการทำงานก็เริ่มหายไปทีละนิด
          รอ Server ขึ้นทีนึงก็หลุดโฟกัสไปทีนึง
        </BlogParagraph>
        <BlogParagraph>
          ฝั่งเว็บเรามีของอย่าง Vite ที่มี {b('Hot Module Replacement (HMR)')} แก้ปุ๊บเห็นผลปั๊บ เลยเกิดคำถามขึ้นมาว่า
          แล้วฝั่ง Minecraft ล่ะ มีอะไรแบบนี้บ้างไหมนะ?
        </BlogParagraph>
        <BlogParagraph>
          ไปขุดดูมาแล้ว คำตอบคือ {b('มี')} ฝั่ง Java มีความสามารถของ JVM ที่เรียกว่า {b('HotSwap')}{' '}
          ที่เปลี่ยนโค้ดของ Plugin ที่กำลังรันอยู่ได้เลยโดยไม่ต้อง Restart Server แต่มีเงื่อนไขนิดนึง
          คือสิ่งที่เราแก้ต้องเป็นแบบที่ JVM รองรับด้วย
        </BlogParagraph>
        <BlogParagraph>
          โพสต์นี้เลยจะพาไปดูตั้งแต่ว่า HotSwap ทำงานยังไง ต้องตั้งค่า PaperMC กับ IntelliJ IDEA ตรงไหนบ้าง
          แล้วลองทำ Plugin ตัวเล็ก ๆ มาแก้โค้ดกันสด ๆ ตอนที่ Server ยังเปิดอยู่
        </BlogParagraph>
        <BlogCallout icon={Info} color="blue" title="เวอร์ชันที่ใช้ในโพสต์นี้">
          อ้างอิง ณ 20 ธันวาคม 2026 ใช้ {b('Paper 26.3 Build #277 (Stable)')} กับ {b('Java 25')} ตอนนี้หน้า Downloads
          ของ PaperMC มี 26.4.1 ด้วย แต่ยังอยู่ในกลุ่ม Experimental เลยยังไม่เอามาเป็นฐานของ Tutorial นี้ (
          <BlogLink href={LINKS.paperDownloads}>Paper Downloads</BlogLink>,{' '}
          <BlogLink href={LINKS.paperGettingStarted}>PaperMC Java requirements</BlogLink>)
        </BlogCallout>
      </BlogSection>

      <BlogSection title="ตกลง PaperMC ทำ HotSwap ได้จริงไหม?">
        <BlogParagraph>
          ได้ แต่ขอเคลียร์ให้ตรงกันก่อนว่า {b('PaperMC ไม่ได้มีระบบ Hot Reload Plugin ของตัวเอง')}{' '}
          แบบกดปุ่มเดียวแล้วโหลด Plugin ใหม่ทั้งหมดให้นะ
        </BlogParagraph>
        <BlogParagraph>
          สิ่งที่ Paper ทำคือรัน Server ด้วย Mojang mappings ให้ตรงกับฝั่งพัฒนา ใน
          <BlogLink href={LINKS.paperInternals}>เอกสาร Minecraft internals ของ PaperMC</BlogLink> เขียนไว้ว่า
          Mojang-mapped server ช่วยให้ Debug ง่ายขึ้นและทำให้ HotSwap Plugin ได้ และ Paper ก็ใช้ Mojang-mapped runtime
          เป็น Default มาตั้งแต่ 1.20.5
        </BlogParagraph>
        <BlogParagraph>ส่วนคนที่เปลี่ยน Class จริง ๆ ไม่ใช่ Paper ถ้าแบ่งหน้าที่ก็ประมาณนี้</BlogParagraph>
        <BlogList
          items={[
            <>
              {b('PaperMC')} ทำให้ชื่อ Class/Method ตอนพัฒนาตรงกับตอนรันมากขึ้น HotSwap เลยสะดวกขึ้น
            </>,
            <>
              {b('JVM')} เป็นคนทำ Class Redefinition คือแทนที่ Bytecode ของ Class ที่โหลดอยู่
            </>,
            <>
              {b('IntelliJ IDEA')} เป็นคนสั่ง Reload Class ผ่าน Debugger หลังจากเรา Compile โค้ดใหม่
            </>,
          ]}
        />
        <BlogParagraph>
          แปลว่าถ้า Plugin ของเราใช้แค่ Paper API ทั่วไป ก็ไม่ต้องลง Plugin Hot Reload อะไรเพิ่มบน Server ไม่ต้องใช้ NMS
          หรือ <Code>paperweight-userdev</Code> ด้วย แค่นี้ก็ทำ Standard HotSwap ได้แล้ว
        </BlogParagraph>
        <BlogParagraph>
          ส่วนว่า HotSwap แก้อะไรได้แค่ไหน เดี๋ยวจะเล่าละเอียดอีกทีช่วงหลัง ตอนนี้ขอเคลียร์ศัพท์ก่อน
          เพราะมีหลายคำที่ชื่อคล้ายกันจนงงได้ง่าย ๆ
        </BlogParagraph>
      </BlogSection>

      <BlogSection title="Hot Reload, HotSwap, /reload ชื่อคล้ายกันแต่คนละเรื่อง">
        <BlogParagraph>
          หลายคนน่าจะเคยคิดว่า <Code>/reload</Code> คือคำตอบของเรื่องนี้ แต่จริง ๆ แล้วแต่ละอย่างทำงานคนละแบบเลย
          ลองดูตารางนี้ก่อน จะได้ไม่เผลอใช้ผิดตัว
        </BlogParagraph>
        <BlogTable
          head={['วิธี', 'ทำอะไร', 'ใช้แทน HotSwap ได้ไหม?']}
          rows={[
            ['Restart Server', 'ปิดและเปิด JVM ใหม่ Plugin โหลดจาก JAR ใหม่', partial('ได้ แต่ต้อง Restart')],
            [<Code>/reload</Code>, 'พยายาม Reload Plugin และส่วนต่าง ๆ ของ Server', no('ไม่แนะนำ')],
            [<Code>/paper reload</Code>, 'Reload การตั้งค่าของ Paper บางส่วน', no('ไม่ได้')],
            ['Standard JVM HotSwap', 'เปลี่ยน Method Body ของ Class ที่โหลดอยู่ ผ่าน Debugger', yes('ได้')],
            [
              'Enhanced HotSwap',
              'ใช้ Runtime ที่เปลี่ยนโครงสร้าง Class ได้ ร่วมกับ Agent',
              yes('ได้มากกว่า Standard'),
            ],
            ['Configuration Reload', 'Plugin อ่านไฟล์ Config ใหม่ผ่านโค้ดที่เราเขียนเอง', partial('เปลี่ยนแค่ค่า Config')],
          ]}
        />
        <BlogCallout icon={TriangleAlert} color="red" title="/reload ไม่ใช่ HotSwap">
          Paper บอกไว้ชัดว่า <Code>/reload</Code> ถูก Deprecated for removal และแนะนำให้ Restart Server เวลาจะอัปเดต
          Plugin ส่วน <Code>/paper reload</Code> เป็นคำสั่ง Unsupported ที่ Reload แค่ Paper configuration บางส่วน
          ไม่ได้ Reload Plugin และไม่ได้ Reload <Code>spigot.yml</Code>
        </BlogCallout>
        <BlogParagraph>
          สรุปสั้น ๆ คือ ถ้าอยากเปลี่ยน {b('Java Code')} ระหว่างพัฒนา ให้ใช้ Debugger HotSwap แต่ถ้าอยากให้ Plugin อ่าน{' '}
          <Code>config.yml</Code> ใหม่ อันนั้นต้องเขียนขั้นตอน Reload Config เอง เช่น เรียก <Code>reloadConfig()</Code>{' '}
          แล้วเอาค่าใหม่ไปอัปเดตตัวแปรหรือระบบที่ใช้อยู่
        </BlogParagraph>
        <BlogParagraph>
          อ่านเพิ่มได้ที่ <BlogLink href={LINKS.paperCommands}>PaperMC Commands</BlogLink> กับ{' '}
          <BlogLink href={LINKS.paperLifecycle}>PaperMC Lifecycle API</BlogLink>
        </BlogParagraph>
      </BlogSection>

      <BlogSection title="แล้วเบื้องหลัง HotSwap ทำงานยังไง?">
        <BlogParagraph>
          ปกติเวลาเราเขียน Java แล้วสั่ง Compile โค้ดจะกลายเป็น Bytecode อยู่ในไฟล์ <Code>.class</Code> จากนั้น Class
          Loader ก็โหลด Class พวกนี้เข้าไปใน JVM
        </BlogParagraph>
        <BlogParagraph>
          พอเปิด HotSwap แทนที่จะปิด Server แล้วเริ่ม JVM ใหม่ Debugger จะส่ง Class เวอร์ชันที่ Compile ใหม่เข้าไป
          ให้ JVM Redefine Class ที่โหลดอยู่แล้ว ขั้นตอนนี้เรียกว่า {b('Class Redefinition')} วนเป็นลูปแบบนี้
        </BlogParagraph>
        <BlogDiagram chart={D.HOTSWAP_FLOW} caption="แก้ → Compile → ส่งผ่าน Debugger → JVM เปลี่ยน Class → เข้าเกมไปลอง" />
        <BlogParagraph>
          เบื้องหลังจะมีศัพท์อยู่ 3 ตัวที่อาจเจอตอนอ่านเอกสาร คือ Java Debug Interface (JDI), Java Debug Wire Protocol
          (JDWP) และ JVM Tool Interface (JVMTI) ไม่ต้องจำตั้งแต่แรกก็ได้ แค่รู้ว่าพวกนี้คือสิ่งที่ทำให้ Debugger
          คุยและสั่งงาน JVM ได้
        </BlogParagraph>
        <BlogParagraph>
          ที่น่าสนใจคือ HotSwap แบบมาตรฐานไม่ได้สร้าง Object เดิมขึ้นมาใหม่ ค่าที่อยู่ใน Field หรือ Static State เลยยังอยู่ครบ
          ไม่ได้ถูก Reset แค่เพราะเราแก้โค้ด แต่มีข้อควรรู้อีกนิด ถ้า Method ไหนกำลังทำงานค้างอยู่บน Call Stack ตอน HotSwap
          มันจะทำงานด้วยโค้ดเดิมต่อไปจนจบ Method นั้นก่อน
        </BlogParagraph>
        <BlogParagraph>
          ใครอยากลงลึกต่อ ลองดู <BlogLink href={LINKS.jdi}>JDI VirtualMachine</BlogLink>,{' '}
          <BlogLink href={LINKS.jdwp}>JDWP Specification</BlogLink> และ{' '}
          <BlogLink href={LINKS.jvmti}>JVMTI Specification</BlogLink> ของ Oracle
        </BlogParagraph>
      </BlogSection>

      <BlogSection title="เตรียมของก่อนลงมือ">
        <BlogParagraph>
          ก่อนเริ่มลองเช็กเวอร์ชันกันก่อน เราเลือกใช้ Paper รุ่น Stable เป็นตัวตั้งต้น จะได้ทำตามบนเวอร์ชันที่ปล่อยใช้งานจริง
        </BlogParagraph>
        <BlogTable
          head={['เครื่องมือ', 'เวอร์ชัน / รายละเอียด']}
          rows={[
            ['Minecraft Java Edition / Paper', '26.3 / Build #277 (Stable)'],
            ['Java Development Kit', '25'],
            ['IDE', 'IntelliJ IDEA'],
            ['Build Tool', 'Gradle 9.7+ (ใช้ Gradle Wrapper)'],
            ['Gradle Plugin', <Code>xyz.jpenilla.run-paper 3.1.0</Code>],
            ['Paper API', <Code>26.3.build.277-stable</Code>],
            ['Debug Port', '5005 (localhost เท่านั้น)'],
          ]}
        />
        <BlogParagraph>
          มีสองอย่างที่ต้องจำ อย่างแรก Paper 26.1 ขึ้นไปต้องใช้ Java 25 ตาม
          <BlogLink href={LINKS.paperGettingStarted}>ตารางเวอร์ชัน Java ของ PaperMC</BlogLink> อย่างที่สอง{' '}
          <Code>run-paper</Code> 3.1.0 ต้องใช้ Gradle 9.7 ขึ้นไป เช็กได้จาก{' '}
          <BlogLink href={LINKS.runPaperPortal}>Gradle Plugin Portal</BlogLink> กับ{' '}
          <BlogLink href={LINKS.runTaskReleases}>run-task releases</BlogLink>
        </BlogParagraph>
        <BlogCallout icon={Lightbulb} color="yellow" title="อยากลอง Paper 26.4.1 Experimental?">
          ก็ลองได้นะ แต่ต้องเปลี่ยน <Code>minecraftVersion</Code>, Paper API dependency และ <Code>api-version</Code>{' '}
          ให้ตรงกันทั้งหมด แล้วอย่าลืมว่ามันยังเป็น Experimental อยู่ ไม่ใช่ฐาน Stable ที่โพสต์นี้ใช้
        </BlogCallout>
      </BlogSection>

      <BlogSection eyebrow="Step 01" color="blue" title="สร้างโปรเจกต์ Gradle">
        <BlogParagraph>
          เปิด IntelliJ IDEA แล้วสร้าง Java Project เลือก Gradle กับ Kotlin DSL จากนั้นตั้ง Project SDK เป็น JDK 25
          แค่นี้ก็พร้อมวางโครงแล้ว โปรเจกต์ที่ได้จะหน้าตาประมาณนี้
        </BlogParagraph>
        <BlogCode code={PROJECT_TREE} />
        <BlogParagraph>
          <Code>settings.gradle.kts</Code>
        </BlogParagraph>
        <BlogCode language="kotlin" code={SETTINGS_GRADLE} />
        <BlogParagraph>
          สร้าง Wrapper ครั้งแรกด้วย Gradle 9.7 ขึ้นไป: <Code>gradle wrapper --gradle-version 9.7</Code> แล้ว Commit{' '}
          <Code>gradlew</Code>, <Code>gradlew.bat</Code>, <Code>gradle/wrapper/gradle-wrapper.jar</Code> กับ{' '}
          <Code>gradle-wrapper.properties</Code> ไปพร้อมโปรเจกต์เลย
        </BlogParagraph>
        <BlogParagraph>
          <Code>build.gradle.kts</Code>
        </BlogParagraph>
        <BlogCode language="kotlin" code={BUILD_GRADLE} />
        <BlogParagraph>
          ตัวที่ทำให้ชีวิตง่ายขึ้นเยอะคือ <Code>run-paper</Code> มันดาวน์โหลด Paper แล้วเปิด Development Server
          พร้อม Plugin ที่ Build จากโปรเจกต์ให้เลย ไม่ต้องไปหา Server JAR หรือคัดลอก Plugin เองทุกรอบ
        </BlogParagraph>
        <BlogParagraph>
          อีกอย่างที่ดีคือ <Code>run-task</Code> ตั้ง <Code>disable.watchdog=true</Code> ให้ <Code>RunServer</Code>{' '}
          เป็น Default อยู่แล้ว Watchdog จะได้ไม่ปิด Server ตอนเราหยุดโค้ดไว้ที่ Breakpoint นาน ๆ แต่ถ้าเปิด Paper ด้วย{' '}
          <Code>java -jar</Code> เองแล้วต้องหยุดที่ Breakpoint นาน ค่อยเติม <Code>-Ddisable.watchdog=true</Code> เอง
          ใช้กับ Development Server เท่านั้นนะ อย่าเอาไปใช้กับ Production
        </BlogParagraph>
        <BlogParagraph>
          อ่านเพิ่ม: <BlogLink href={LINKS.runTask}>run-task</BlogLink>,{' '}
          <BlogLink href={LINKS.runPaperPortal310}>Gradle Plugin Portal</BlogLink> และ{' '}
          <BlogLink href={LINKS.paperProjectSetup}>Paper Project Setup</BlogLink>
        </BlogParagraph>
      </BlogSection>

      <BlogSection eyebrow="Step 02" color="red" title="ทำ Plugin ตัวอย่างสักตัว">
        <BlogParagraph>
          มาทำ Plugin ตัวเล็ก ๆ กัน เพิ่มคำสั่ง <Code>/hotdemo</Code> ที่ตอบข้อความกลับมาพร้อมตัวนับว่าเรียกไปกี่ครั้งแล้ว
          ที่ทำแบบนี้เพราะจะได้เห็นชัด ๆ สองอย่าง คือหลังแก้โค้ดข้อความเปลี่ยนจริงไหม และตัวนับใน Memoryยังนับต่อจากเดิมหรือเปล่า
        </BlogParagraph>
        <BlogParagraph>
          <Code>src/main/java/com/smilekrub/demo/HotSwapPlugin.java</Code>
        </BlogParagraph>
        <BlogCode language="java" code={PLUGIN_JAVA} />
        <BlogParagraph>
          <Code>src/main/resources/plugin.yml</Code>
        </BlogParagraph>
        <BlogCode language="yaml" code={PLUGIN_YML} />
        <BlogParagraph>
          ตรงนี้เลือกใช้ <Code>plugin.yml</Code> แบบ Bukkit-compatible ที่ Paper รองรับอยู่แล้ว ส่วน{' '}
          <Code>paper-plugin.yml</Code> เป็นอีกระบบนึงที่ Register Command ต่างออกไป สำหรับเดโมเล็ก ๆ แบบนี้{' '}
          <Code>plugin.yml</Code> ตรงไปตรงมาที่สุด
        </BlogParagraph>
      </BlogSection>

      <BlogSection eyebrow="Step 03" color="yellow" title="เปิด Paper Server พร้อม JDWP">
        <BlogParagraph>บน macOS/Linux</BlogParagraph>
        <BlogCode language="bash" code="./gradlew runServer" />
        <BlogParagraph>บน Windows</BlogParagraph>
        <BlogCode language="powershell" code=".\gradlew.bat runServer" />
        <BlogParagraph>
          ถ้าเปิดครั้งแรกแล้ว Server ยังไม่ยอมขึ้น ลองดูไฟล์ <Code>eula.txt</Code> ในโฟลเดอร์ของ Development Server ก่อน
          ต้องยอมรับ Minecraft EULA โดยแก้ค่าตามที่ไฟล์บอก แล้วค่อยเปิด Server อีกรอบ
        </BlogParagraph>
        <BlogParagraph>
          ถ้าไม่ได้ใช้ <Code>run-paper</Code> ก็เปิด Paper JAR ที่ลง Plugin ไว้แล้วด้วยคำสั่ง Java ตรง ๆ ได้เหมือนกัน
          (เปลี่ยน <Code>paper.jar</Code> เป็นชื่อไฟล์ที่ใช้จริงด้วยนะ)
        </BlogParagraph>
        <BlogCode language="bash" code={JAVA_JAR_COMMAND} />
        <BlogTable
          head={['JDWP Parameter', 'ความหมาย']}
          rows={[
            [<Code>transport=dt_socket</Code>, 'ใช้ Socket คุยกับ Debugger'],
            [<Code>server=y</Code>, 'JVM รอรับ Connection จาก Debugger'],
            [<Code>suspend=n</Code>, 'Server เริ่มทำงานเลยโดยไม่ต้องรอ Debugger'],
            [<Code>address=127.0.0.1:5005</Code>, 'เปิด Debug Port ให้ต่อได้เฉพาะในเครื่อง'],
          ]}
        />
        <BlogParagraph>ถ้าตั้งถูก ตอนเปิด Server จะเห็นบรรทัดนี้ใน Console</BlogParagraph>
        <BlogCode code="Listening for transport dt_socket at address: 5005" />
        <BlogCallout icon={ShieldAlert} color="red" title="อย่าเปิด Debug Port สู่ Internet">
          ใช้ Debug Port กับ Development Server เท่านั้น และอย่าเปิด JDWP ด้วย <Code>address=*:5005</Code>{' '}
          เพราะใครที่ต่อ Debugger ได้ก็ตรวจสอบและควบคุม JVM ได้ ถ้าจำเป็นต้อง Debug ข้ามเครื่อง
          ให้ใช้ช่องทางส่วนตัวที่ได้รับอนุญาตอย่าง SSH tunnel แล้วคงการ bind ไว้ที่ loopback
        </BlogCallout>
      </BlogSection>

      <BlogSection eyebrow="Step 04" color="green" title="ให้ IntelliJ IDEA ต่อเข้ากับ Server">
        <BlogList
          ordered
          items={[
            <>
              ไปที่ <Code>{'Run > Edit Configurations...'}</Code>
            </>,
            <>
              กด <Code>+</Code> แล้วเลือก <Code>Remote JVM Debug</Code>
            </>,
            <>
              ตั้งชื่อว่า <Code>Paper Debug</Code>
            </>,
            <>
              เลือกโหมด Attach ใส่ Host เป็น <Code>localhost</Code> และ Port เป็น <Code>5005</Code>
            </>,
            'ถ้า IDE ให้เลือก Module หรือ Classpath ให้เลือก Module ของ Plugin',
            'กด Apply แล้ว OK',
            <>
              ตอนที่ Paper Server รันอยู่ เลือก <Code>Paper Debug</Code> แล้วกดปุ่ม Debug
            </>,
          ]}
        />
        <BlogParagraph>
          ถ้าต่อติด IntelliJ จะเปิด Debug Session ที่เกาะกับ JVM ของ Paper Server ตัวเดิม ไม่ได้เปิด Server ใหม่ขึ้นมาอีกตัว
          ตรงนี้สำคัญมาก เพราะเราต้องการ Debug Server ที่กำลังรัน Plugin ของเราอยู่จริง ๆ
        </BlogParagraph>
        <BlogParagraph>
          อยากดูภาพประกอบตอนตั้งค่า เปิด{' '}
          <BlogLink href={LINKS.paperDebuggerSetup}>PaperMC – Debugging your plugin</BlogLink> ได้เลย
        </BlogParagraph>
      </BlogSection>

      <BlogSection eyebrow="Step 05" color="blue" title="ตั้งค่า HotSwap ใน IntelliJ IDEA">
        <BlogParagraph>เข้าไปที่เมนูนี้</BlogParagraph>
        <BlogCode code={INTELLIJ_HOTSWAP_PATH} />
        <BlogParagraph>แล้วตั้งค่าประมาณนี้</BlogParagraph>
        <BlogTable
          head={['Setting', 'Value']}
          rows={[
            ['Build project before reloading classes', 'Enabled'],
            ['Reload classes after compilation', 'Always'],
            ['Suggest HotSwap in the editor when code is modified', 'Enabled (ถ้ามีในเวอร์ชันที่ใช้)'],
          ]}
        />
        <BlogParagraph>พอแก้โค้ดเสร็จ จะสั่งให้ IntelliJ ส่ง Class ใหม่เข้า Server ได้หลายทาง เลือกทางไหนก็ได้</BlogParagraph>
        <BlogList
          items={[
            <>
              กด <Code>Apply HotSwap</Code> ที่โผล่ขึ้นมาใน Editor
            </>,
            <>
              ใช้ <Code>{'Run > Debugging Actions > Reload Changed Classes'}</Code>
            </>,
            <>
              สั่ง <Code>{'Build > Build Project'}</Code> แล้วให้ Debugger โหลด Class หลัง Compile เสร็จ
            </>,
          ]}
        />
        <BlogParagraph>
          ถ้าอยากให้ Build เองทุกครั้งที่ Save ลองเปิด <Code>{'Settings > Tools > Actions on Save > Build project'}</Code>{' '}
          และดูการตั้งค่า Auto-make ตอน Application รันอยู่ใน Advanced Settings ด้วย ชื่อเมนูอาจต่างกันนิดหน่อยตามเวอร์ชัน
          IntelliJ IDEA และขึ้นกับว่าให้ Gradle เป็นคน Build หรือเปล่า
        </BlogParagraph>
        <BlogCallout icon={Lightbulb} color="yellow" title="ลองกดเองก่อนสักรอบ">
          อย่าเพิ่งเปิด Auto-build ตั้งแต่แรก ลองกด Apply HotSwap เองก่อนสักครั้ง จะได้รู้ว่าต่อ Debugger ถูกตัวและ Compile
          ผ่านจริง พอทุกอย่างลงตัวแล้วค่อยเปิด Auto-build ก็ยังไม่สาย อีกอย่าง การเลือก <Code>Always</Code>{' '}
          อย่างเดียวไม่ได้แปลว่าโค้ดจะถูก Compile ทุกครั้งที่กด Save นะ
        </BlogCallout>
        <BlogParagraph>
          ดูเพิ่มได้ที่ <BlogLink href={LINKS.jbHotswap}>HotSwap in IntelliJ IDEA</BlogLink> และ{' '}
          <BlogLink href={LINKS.jbAutoReload}>Automatic reload</BlogLink> ของ JetBrains
        </BlogParagraph>
      </BlogSection>

      <BlogSection title="ถึงเวลาลองของ: แก้โค้ดโดยไม่ต้องออกจากเกม">
        <BlogParagraph>
          เปิด Minecraft Java Edition 26.3 แล้วเข้า Development Server ที่ <Code>localhost</Code> ได้เลย
          (Port เข้าเกมยังเป็น 25565 เหมือนเดิมนะ ส่วน 5005 เป็นของ Debugger ไม่ใช่ Port เข้าเกม)
        </BlogParagraph>
        <BlogParagraph>
          พิมพ์ <Code>/hotdemo</Code> ในแชตสองรอบ ควรเห็นอะไรประมาณนี้
        </BlogParagraph>
        <BlogCode
          code={`Version 1 | Count: 1
Version 1 | Count: 2`}
        />
        <BlogParagraph>
          ทีนี้สลับกลับไปที่ IntelliJ แล้วแก้แค่บรรทัดที่ส่งข้อความใน <Code>onCommand()</Code>
        </BlogParagraph>
        <BlogCode language="java" code={'sender.sendMessage("Version 2 - HotSwap! | Count: " + count);'} />
        <BlogParagraph>
          กด Apply HotSwap หรือ Reload Changed Classes รอให้ Compile และ Redefine เสร็จ แล้วกลับเข้าเกมได้เลย
          ไม่ต้อง Disconnect ไม่ต้องเข้า Server ใหม่ ลองพิมพ์ <Code>/hotdemo</Code> อีกรอบ
        </BlogParagraph>
        <BlogParagraph>ถ้าทุกอย่างเป็นไปตามแผน รอบนี้ข้อความควรเปลี่ยนเป็น</BlogParagraph>
        <BlogCode code="Version 2 - HotSwap! | Count: 3" />
        <BlogParagraph>ได้แบบนี้เมื่อไหร่ แปลว่าเราเห็นสองอย่างที่สำคัญแล้ว</BlogParagraph>
        <BlogList
          ordered
          items={[
            <>
              {b('Code Replacement')} ข้อความเปลี่ยนจาก Version 1 เป็น Version 2 ทั้งที่ Server ยังเปิดอยู่
            </>,
            <>
              {b('State Preservation')} ตัวนับยังนับต่อจาก 2 เป็น 3 ไม่ได้กลับไปเริ่มที่ 1 ใหม่
            </>,
          ]}
        />
        <BlogParagraph>
          ที่เลือกใช้คำสั่ง <Code>/hotdemo</Code> แทน <Code>PlayerJoinEvent</Code> ก็เพราะเทสซ้ำได้ง่ายกว่า
          ไม่ต้องออกจากเกมแล้วเข้าใหม่ทุกครั้งเพื่อให้ Event ทำงาน
        </BlogParagraph>
        <BlogCallout icon={Info} color="blue" title="หมายเหตุ">
          ข้อความใน Console และในเกมข้างบนเป็นผลลัพธ์ที่คาดหวังจากตัวอย่าง ไม่ใช่ผลที่วัดจากการรัน Server จริง
        </BlogCallout>
      </BlogSection>

      <BlogSection title="Standard HotSwap ทำอะไรได้แค่ไหน?">
        <BlogParagraph>
          อันนี้น่าจะเป็นส่วนที่สำคัญที่สุดของโพสต์เลย เพราะคำว่า HotSwap ฟังแล้วชวนให้คิดว่าแก้อะไรก็ได้ไม่ต้อง Restart
          แต่ถ้าใช้ Standard JVM HotSwap ผ่าน IntelliJ IDEA ขอบเขตจริง ๆ ค่อนข้างชัด คือ{' '}
          {b('แก้ข้างใน Method เดิมได้ แต่เปลี่ยนโครงสร้าง Class ไม่ได้')}
        </BlogParagraph>
        <BlogTable
          head={['สิ่งที่แก้', 'Standard JVM HotSwap', 'หมายเหตุ']}
          rows={[
            ['เปลี่ยนข้อความหรือ Constant ใน Method เดิม', yes(), <>เช่น เปลี่ยนข้อความตอบกลับของ <Code>/hotdemo</Code></>],
            [<>แก้เงื่อนไข <Code>if/else</Code> หรือ Logic ใน Method เดิม</>, yes(), 'ต้อง Compile แล้ว Reload Class ผ่าน Debugger'],
            ['แก้โค้ดใน Method ของ Listener ที่ Register อยู่แล้ว', yes(), 'เรียกครั้งถัดไปจะใช้โค้ดใหม่ หลัง Frame เก่าออกจาก Call Stack'],
            ['เพิ่ม / ลบ Method', no(), 'เป็นการเปลี่ยนโครงสร้าง Class'],
            ['เพิ่ม / ลบ Field', no(), 'รวมถึง Field แบบ Static'],
            ['เปลี่ยน Method Signature หรือ Return Type', no(), 'ต้องใช้ Enhanced HotSwap หรือ Restart'],
            ['เปลี่ยน Superclass / Interface หรือโครงสร้าง Class', no(), 'เป็นการเปลี่ยน Class Schema'],
            [
              'เพิ่ม Lambda หรือ Anonymous Class ที่ทำให้เกิด Class Structure ใหม่',
              no('ไม่รองรับถ้าโครงสร้างเปลี่ยน'),
              'ถึงโค้ดที่แก้จะดูเหมือนอยู่ใน Method เดิมก็ตาม',
            ],
            [<Code>plugin.yml</Code>, no(), 'ไม่ใช่ Bytecode และถูกอ่านตอนโหลด Plugin'],
            [<Code>config.yml</Code>, partial('ไม่ Reload ให้เอง'), 'ต้องสั่ง Reload Config และอัปเดตค่าที่ใช้อยู่เอง'],
            ['เพิ่ม Listener หรือ Scheduler Task ใหม่', partial('ไม่ทำให้เอง'), 'ต้องมีโค้ด Register และสั่งให้ส่วนนั้นทำงาน'],
            [<>เรียก <Code>onEnable()</Code> / <Code>onDisable()</Code> ใหม่</>, partial('ไม่ทำให้เอง'), 'HotSwap ไม่ได้เริ่ม Plugin Lifecycle ใหม่'],
            ['เปลี่ยน Dependency หรือ JAR ที่โหลดแล้ว', no(), 'Build แล้ว Restart เพื่อโหลด Dependency ใหม่'],
          ]}
        />
        <BlogParagraph>
          ย้ำอีกรอบ ถ้า Method ที่เราแก้กำลังทำงานค้างอยู่บน Call Stack โค้ดใหม่จะยังไม่แทนที่รอบนั้นทันที
          ต้องรอให้ Method เดิมจบก่อน การเรียกครั้งถัดไปถึงจะได้ Method Body เวอร์ชันใหม่
        </BlogParagraph>

        <BlogSubheading>แล้ว Listener กับ Scheduler ล่ะ?</BlogSubheading>
        <BlogParagraph>แยกเป็นสองกรณี</BlogParagraph>
        <BlogList
          items={[
            'ถ้า Listener ถูก Register ไว้แล้ว และเราแค่แก้ Method Body ของ Event Handler เดิม การเรียกครั้งถัดไปจะได้โค้ดใหม่',
            <>
              ถ้าเพิ่ม Listener ใหม่ เพิ่ม Scheduler Task ใหม่ หรือแก้ขั้นตอน Register ให้มีรายการใหม่ HotSwap จะไม่ย้อนไปเรียก{' '}
              <Code>onEnable()</Code> ให้ ต้องมีวิธีเรียกขั้นตอน Register นั้นเองอย่างชัดเจน หรือ Restart ไปเลย
            </>,
          ]}
        />

        <BlogSubheading>
          แล้ว <Code>config.yml</Code> ล่ะ?
        </BlogSubheading>
        <BlogParagraph>
          ไฟล์ Config ไม่ใช่ Java Class ตัว Standard HotSwap เลยไม่ได้ Reload ให้ ถ้าอยาก Reload ต้องเขียนคำสั่งหรือกลไกเอง
          เช่น เรียก <Code>reloadConfig()</Code> แล้วอ่านค่าใหม่ พร้อมอัปเดตค่าที่ Cache ไว้ใน Object อื่น ๆ ด้วย
          เพราะถ้า Plugin อ่านค่าไปเก็บไว้ในตัวแปรตั้งแต่ตอน <Code>onEnable()</Code> แค่เรียก <Code>reloadConfig()</Code>{' '}
          อย่างเดียวอาจยังไม่พอ
        </BlogParagraph>
        <BlogParagraph>
          ข้อจำกัดพวกนี้อ้างอิงจาก <BlogLink href={LINKS.jbLimitations}>JetBrains – HotSwap limitations</BlogLink> และ{' '}
          <BlogLink href={LINKS.jbHotswap}>HotSwap in IntelliJ IDEA</BlogLink>
        </BlogParagraph>
      </BlogSection>

      <BlogSection title="อยากแก้โครงสร้าง Class ด้วย: Enhanced HotSwap">
        <BlogParagraph>
          ถ้าแก้แค่ Logic หรือข้อความข้างใน Method เดิม {b('Standard HotSwap ก็พอแล้ว')} ไม่ต้องลง JBR หรือ HotswapAgent
          อะไรเพิ่ม
        </BlogParagraph>
        <BlogParagraph>
          แต่ถ้าอยากเพิ่มหรือลบ Method, Field หรือ Class ระหว่างที่ Server ยังรันอยู่ ต้องใช้{' '}
          {b('Enhanced Class Redefinition')} ซึ่งต้องมี Runtime ที่รองรับ และอาจใช้ HotswapAgent
          ช่วยจัดการส่วนที่เกี่ยวกับ Framework หรือ Resource ด้วย ขอแยกหน้าที่ให้ชัดก่อน
        </BlogParagraph>
        <BlogList
          items={[
            <>
              {b('JBR ที่เปิด Enhanced Class Redefinition หรือ DCEVM')} คือ Runtime ที่ทำให้ JVM เปลี่ยนโครงสร้าง Class
              ได้มากกว่า Standard เลือกใช้อย่างใดอย่างหนึ่ง ไม่ได้แปลว่าต้องลง JBR กับ DCEVM ซ้อนกัน
            </>,
            <>
              {b('HotswapAgent')} คือ Agent ที่ช่วยจัดการ Reload ระดับ Framework และ Resource มี Plugin สำหรับ Framework
              บางตัวด้วย แต่ตัวมันเองไม่ได้ทำให้ JVM ธรรมดาเปลี่ยนโครงสร้าง Class ได้ ต้องใช้คู่กับ Runtime ที่รองรับ
            </>,
            <>
              {b('IntelliJ IDEA')} ยังเป็น Debugger ที่สั่ง Reload Class เหมือนเดิม แต่ต้องแน่ใจว่า Paper Server
              รันด้วย Runtime ที่ตั้งค่า Enhanced HotSwap ไว้จริง
            </>,
          ]}
        />

        <BlogSubheading>Enhanced HotSwap ได้อะไรเพิ่ม?</BlogSubheading>
        <BlogParagraph>
          ตามเอกสารของ HotswapAgent ถ้าใช้คู่กับ Runtime ที่รองรับ Enhanced Class Redefinition อย่าง JBR หรือ DCEVM
          จะแก้ได้มากกว่า Standard ประมาณนี้
        </BlogParagraph>
        <BlogTable
          head={['สิ่งที่แก้', 'Standard JVM HotSwap', 'Enhanced Runtime + HotswapAgent']}
          rows={[
            ['แก้ Method Body', yes(), yes()],
            ['เพิ่ม / ลบ / แก้ Method', no(), yes()],
            ['เพิ่ม / ลบ / แก้ Field', no(), yes()],
            ['เพิ่ม / ลบ Class รวมถึง Anonymous Class', no(), yes()],
            ['เพิ่ม / ลบ Enum Values', no(), yes()],
            ['จัดการ Static Member และ Initialization', partial('มีข้อจำกัด'), yes('HotswapAgent ช่วยจัดการ')],
            ['เปลี่ยน Class Hierarchy เช่น Superclass', no(), no()],
            [
              <>
                Reload <Code>plugin.yml</Code> และ Plugin Lifecycle ของ Paper
              </>,
              no(),
              partial('ไม่รับประกัน / ต้องจัดการเอง'),
            ],
          ]}
        />
        <BlogParagraph>
          คำว่า “รองรับ” ฝั่ง Enhanced หมายถึงความสามารถที่ HotswapAgent ระบุไว้สำหรับ Runtime ที่รองรับ
          ไม่ได้แปลว่าทุกการเปลี่ยนแปลงจะไม่มีปัญหากับทุก Paper Plugin หรือทุกเวอร์ชันของ Java
          ยังต้องใช้ JBR/DCEVM กับ Agent รุ่นที่เข้ากันได้ แล้วเทสกับ Plugin ของเราจริง ๆ
        </BlogParagraph>
        <BlogCallout icon={TriangleAlert} color="yellow" title="ข้อจำกัดที่ยังอยู่">
          การเปลี่ยน Class Hierarchy เช่น เปลี่ยน Superclass หรือเอา Interface ออก ยังเป็นข้อจำกัดที่เอกสาร HotswapAgent
          ระบุไว้ ส่วนการ Reload Framework/Resource ก็ทำได้เฉพาะส่วนที่ Agent มี Plugin หรือ Configuration รองรับ
          และไม่ได้แปลว่า Paper จะ Register Listener, Scheduler หรือเรียก <Code>onEnable()</Code> ใหม่ให้เอง
        </BlogCallout>

        <BlogSubheading>ตั้งค่ากับ Paper 26.3 / Java 25 ยังไง?</BlogSubheading>
        <BlogParagraph>
          โพสต์นี้ใช้ Java 25 ก็เลือก JBR 25 ที่ HotswapAgent บอกว่ารองรับ แล้วทำตาม Quick Start ของ HotswapAgent
          สำหรับ JDK 17 ขึ้นไป ปกติไม่ต้องลง DCEVM แยกซ้อนเข้าไปอีก
        </BlogParagraph>
        <BlogList
          ordered
          items={[
            <>
              ดาวน์โหลด JBR 25 ให้ตรงกับ OS จาก{' '}
              <BlogLink href={LINKS.jbrReleases}>JetBrains Runtime Releases</BlogLink>
            </>,
            <>
              ดาวน์โหลด HotswapAgent รุ่นที่เข้ากันได้จาก{' '}
              <BlogLink href={LINKS.hotswapAgentReleases}>HotswapAgent Releases</BlogLink>
            </>,
            <>
              เอาไฟล์ Agent ไปวางที่ <Code>{'<JBR_HOME>/lib/hotswap/hotswap-agent.jar'}</Code> ใช้ชื่อ{' '}
              <Code>hotswap-agent.jar</Code> ตามที่เอกสารกำหนด
            </>,
            <>
              ตั้งให้ Gradle <Code>runServer</Code> ใช้ JBR 25 เป็น Java Launcher
            </>,
            'เพิ่ม JVM options สำหรับ Enhanced Redefinition, HotswapAgent และ JDWP',
            'Restart Development Server หนึ่งรอบให้มันขึ้นด้วย Runtime และ Agent ชุดใหม่ แล้วค่อย Attach IntelliJ Debugger',
          ]}
        />
        <BlogParagraph>JVM options ที่ใช้</BlogParagraph>
        <BlogCode code={ENHANCED_JVM_OPTIONS} />
        <BlogParagraph>
          ใส่ใน <Code>build.gradle.kts</Code> ได้แบบนี้
        </BlogParagraph>
        <BlogCode language="kotlin" code={ENHANCED_GRADLE} />
        <BlogParagraph>เช็กว่า Gradle มองเห็น JBR Toolchain แล้วหรือยัง</BlogParagraph>
        <BlogCode language="bash" code="./gradlew -q javaToolchains" />
        <BlogParagraph>
          บน Windows ใช้ <Code>gradlew.bat -q javaToolchains</Code>
        </BlogParagraph>
        <BlogCallout icon={Info} color="blue" title="แล้ว DCEVM ล่ะ?">
          DCEVM เป็นอีกแนวทาง/Runtime สำหรับ Enhanced Class Redefinition ไม่ใช่ชื่ออื่นของ HotswapAgent
          และไม่ใช่ของที่ต้องลงคู่กับ JBR ทุกกรณี เอกสาร JetBrains เรื่องตั้งค่า DCEVM ใน IntelliJ ระบุ JBR 17/21
          ส่วนหน้า HotswapAgent ตอนนี้มี Quick Start สำหรับ JBR 17, 21 และ 25 ถ้าใช้ Paper 26.3 / Java 25
          ก็ยึดคู่มือ HotswapAgent สำหรับ JBR 25 และเช็ก Release ที่เลือกเป็นหลัก
        </BlogCallout>
        <BlogParagraph>
          สำหรับ Paper Plugin ทั่วไป เราแนะนำให้เริ่มจาก Standard HotSwap ก่อน Enhanced HotSwap
          เหมาะกับตอนที่ต้องเปลี่ยนโครงสร้าง Class จริง ๆ และควรลองบน Development Server ที่แยกจาก Production เสมอ
        </BlogParagraph>
        <BlogParagraph>
          อ่านเพิ่ม: <BlogLink href={LINKS.hotswapAgentSite}>HotswapAgent – Features and JBR setup</BlogLink>,{' '}
          <BlogLink href={LINKS.hotswapAgentQuickStart}>HotswapAgent – Quick Start JDK 17+</BlogLink>,{' '}
          <BlogLink href={LINKS.jbDcevm}>JetBrains – DCEVM setup</BlogLink>
        </BlogParagraph>
      </BlogSection>

      <BlogSection title="ติดปัญหา? ลองเช็กตรงนี้ก่อน">
        <BlogTable
          head={['ปัญหา', 'สิ่งที่ควรเช็ก']}
          rows={[
            ['Connection refused', 'Paper Server เปิดอยู่ไหม, JDWP argument ถูกส่งให้ JVM ของ Server หรือเปล่า, Host/Port ตรงกันไหม'],
            ['Port already in use', 'มี JVM อื่นใช้ Port 5005 อยู่ไหม หรือเปลี่ยน Port ให้ตรงกันทั้ง Server และ IDE'],
            [
              'Loaded classes are up to date. Nothing to reload.',
              'Compile แล้วหรือยัง, เปิด Build before reloading ไหม, IDE ผูกกับ Module ที่ถูกต้องหรือเปล่า',
            ],
            ['Scheme change / Operation not supported', 'มีการเพิ่ม Field, Method หรือเปลี่ยน Signature ที่ JVM ไม่รองรับหรือเปล่า'],
            ['HotSwap สำเร็จแต่โค้ดยังเหมือนเดิม', 'เรียก Method ใหม่อีกรอบ, เช็ก Class Loader, Artifact ที่ใช้เปิด Server และ mappings ให้ตรงกัน'],
            [<Code>Unrecognized VM option 'AllowEnhancedClassRedefinition'</Code>, 'Server ใช้ JBR Build ที่รองรับหรือเปล่า ไม่ใช่ JDK มาตรฐาน'],
            ['Auto HotSwap ไม่ทำงาน', 'เช็ก Auto-build และตั้ง Reload classes after compilation เป็น Always เพราะโหมด Ask อาจข้าม Background Build'],
            ['Server หยุด Tick ขณะ Debug', 'ถ้าหยุดที่ Breakpoint นาน Paper Watchdog หรือ Client Timeout อาจทำงาน'],
          ]}
        />
        <BlogParagraph>
          ถ้าต้องหยุด Server ค้างไว้ที่ Breakpoint นาน ๆ PaperMC มี JVM option <Code>-Ddisable.watchdog=true</Code>{' '}
          ให้ใช้กับ Development Server แต่อย่าเปิดบน Production เพราะ Watchdog มีไว้จับ Server ที่ค้างจริง
          และต่อให้ปิด Watchdog ก็ไม่ได้กัน Client Timeout ได้ทุกกรณี
        </BlogParagraph>
        <BlogParagraph>
          ถ้า Plugin ใช้ NMS หรือมีขั้นตอน remap, shading หรือ obfuscation มาเกี่ยว ต้องเช็กให้ดีว่า Class ที่ IDE
          Compile ออกมาตรงกับ Class ที่ Server โหลดจริงไหม ส่วนใครใช้ paperweight-userdev ลองอ่าน
          <BlogLink href={LINKS.paperUserdev}>เอกสาร userdev</BlogLink> แล้วเลือก Mojang-mapped artifact
          ให้ตรงกับเวอร์ชันที่ใช้อยู่
        </BlogParagraph>
      </BlogSection>

      <BlogSection title="เอา HotSwap ไปใช้บน Production ได้ไหม?">
        <BlogParagraph>
          ส่วนตัวไม่แนะนำเลย HotSwap เปลี่ยนแค่โค้ดที่รันอยู่ใน JVM ไม่ได้แก้ไฟล์ JAR ที่ Server จะใช้ตอนเปิดครั้งถัดไป
          แถมยังมีโอกาสที่State ใน Memoryจะไม่เข้ากับโค้ดเวอร์ชันใหม่ด้วย
        </BlogParagraph>
        <BlogParagraph>
          ทางที่ปลอดภัยกว่าคือใช้ HotSwap ตอนพัฒนาและเทส ส่วนตอนอัปเดต Production ก็ Build, Test, สำรองข้อมูลตามความเหมาะสม
          แล้วค่อย Deploy JAR และ Restart ตามแผนที่เตรียมไว้
        </BlogParagraph>
        <BlogParagraph>
          แต่ถ้าสิ่งที่อยากเปลี่ยนตอน Production ยังเปิดอยู่มีแค่ข้อความ ราคา หรือค่าตั้งต่าง ๆ ลองออกแบบระบบ
          Configuration Reload ใน Plugin เอง เช่น เรียก <Code>reloadConfig()</Code> แล้วตรวจค่าก่อนเอาไปใช้
          แบบนี้เหมาะกว่าการเปิด Debugger เข้าไปแก้โค้ดบน Production เยอะ
        </BlogParagraph>
      </BlogSection>

      <BlogSection title="สรุป: อะไรได้ อะไรไม่ได้ แล้วควรเลือกแบบไหน">
        <BlogParagraph>
          ถ้าจะจำตารางเดียวจากโพสต์นี้ ขอให้เป็นตารางนี้ แยกให้เห็นว่าอะไรทำได้ด้วย Standard JVM อะไรต้องใช้ Enhanced Runtime
          และอะไรไม่ใช่งานของ HotSwap เลย
        </BlogParagraph>
        <BlogTable
          head={['อยากทำอะไร', 'Standard', 'Enhanced + Agent', 'ควรใช้วิธีไหน']}
          rows={[
            ['แก้ Logic / ข้อความใน Method เดิม', yes(), yes(), 'เริ่มจาก Standard HotSwap'],
            ['แก้ Method Body ของ Listener ที่ Register แล้ว', yes(), yes(), 'Standard ได้ ถ้าเป็น Method เดิม'],
            ['เพิ่ม / ลบ Method หรือ Field', no(), yes(), 'Enhanced HotSwap และเช็ก Compatibility'],
            ['เพิ่ม / ลบ Class หรือ Enum Values', no(), yes(), 'Enhanced HotSwap และเช็ก Compatibility'],
            ['เปลี่ยน Superclass / Class Hierarchy', no(), no(), 'ปรับโครงสร้างแล้ว Restart'],
            [<><Code>plugin.yml</Code> / Metadata</>, no(), no(), 'Build ใหม่แล้ว Restart'],
            [
              <Code>config.yml</Code>,
              partial('ไม่ Reload เอง'),
              partial('ไม่ Reload เอง'),
              <>
                เขียน Config Reload เอง เช่น <Code>reloadConfig()</Code> และอัปเดตค่าที่ Cache ไว้
              </>,
            ],
            ['เพิ่ม Listener หรือ Scheduler ใหม่', partial('ไม่ Register เอง'), partial('ไม่ Register เอง'), 'เรียกขั้นตอน Register เอง หรือ Restart'],
            [<>ให้ <Code>onEnable()</Code> ทำงานใหม่</>, partial('ไม่ทำให้เอง'), partial('ไม่ทำให้เอง'), 'จัดการ Lifecycle เอง หรือ Restart'],
            ['เปลี่ยน Dependency / Library', no(), partial('ไม่รับประกัน'), 'Build แล้ว Restart'],
          ]}
        />
        <BlogParagraph>หรือถ้าขี้เกียจอ่านตาราง ดู Diagram นี้ก็พอ</BlogParagraph>
        <BlogDiagram chart={D.CHOOSE_FLOW} caption="แก้อะไรไป ก็เลือกวิธีตามนั้น" />

        <BlogSubheading>ถ้าเพิ่งเริ่ม ลองตามนี้</BlogSubheading>
        <BlogList
          ordered
          items={[
            <>
              {b('แก้โค้ดใน Method เดิม')} ใช้ Standard JVM HotSwap ผ่าน IntelliJ IDEA ได้เลย เป็นเคสที่รองรับชัดที่สุด
            </>,
            <>
              {b('เพิ่ม Method หรือ Field')} ต้องเปลี่ยนไปใช้ Enhanced Runtime ที่รองรับ เช่น JBR ที่เปิด Enhanced Class
              Redefinition หรือ DCEVM พร้อม HotswapAgent
            </>,
            <>
              {b(<>เปลี่ยน <Code>plugin.yml</Code>, Dependency หรือ Plugin Lifecycle</>)} อย่าคาดหวังให้ HotSwap จัดการให้
              ใช้ Build/Restart หรือเขียนระบบ Reload เฉพาะส่วนแทน
            </>,
            <>
              {b('เปลี่ยน Config')} เขียนคำสั่ง Reload Config เอง แล้วอย่าลืมอัปเดตค่าที่ Plugin อ่านไปเก็บไว้แล้ว
            </>,
            <>
              {b('ใช้แค่ตอน Development')} แยก Development Server กับ Production ให้ชัด และอย่าเปิด JDWP ให้คนนอกเข้าถึง
            </>,
          ]}
        />

        <BlogSubheading>Checklist ก่อนลอง</BlogSubheading>
        <BlogList
          items={[
            'Paper Server ใช้ Java เวอร์ชันที่ตรงกับ Paper รุ่นนั้น',
            <>
              เปิด JDWP บน <Code>127.0.0.1</Code> และใช้ Port เดียวกับ IntelliJ IDEA
            </>,
            'IntelliJ IDEA Attach กับ JVM ของ Paper Server ตัวที่ต้องการแก้',
            'Compile ใหม่ก่อนสั่ง Reload Changed Classes',
            'ถ้าใช้ Standard HotSwap แก้เฉพาะ Method Body ของ Class เดิม',
            'ถ้าเพิ่ม Method/Field ใช้ Enhanced Runtime ที่รองรับ และดู Log ของ Agent',
            <>
              ไม่คาดหวังให้ <Code>plugin.yml</Code>, Config, การ Register Listener หรือ <Code>onEnable()</Code> Reload เอง
            </>,
            'ลองบน Development Server ก่อนเอาไปใช้ใน Workflow จริง',
          ]}
        />
      </BlogSection>

      <BlogSection title="ส่งท้าย">
        <BlogParagraph>
          กลับมาที่คำถามตอนแรก Minecraft มี Hot Reload ไหม? ถ้าหมายถึงแบบ HMR ที่แก้อะไรก็เห็นผลทันทีทุกอย่าง ก็ยังไม่ขนาดนั้น
          แต่ถ้าหมายถึงการแก้โค้ดแล้วกลับเข้าเกมไปลองต่อได้เลยโดยไม่ต้อง Restart อันนี้ {b('ทำได้จริง')} ด้วย JVM HotSwap
          และ PaperMC เองก็มีเอกสารพูดถึงการใช้ HotSwap กับ Plugin ไว้ตรง ๆ
        </BlogParagraph>
        <BlogParagraph>
          สิ่งที่ต้องทำก็แค่เปิด Paper Server พร้อม JDWP ต่อ IntelliJ IDEA Debugger เข้าไป Compile Class ที่แก้
          แล้วสั่ง Reload Changed Classes ถ้าเป็นการแก้ที่ JVM รองรับ โค้ดใหม่ก็จะถูกใช้ทันทีโดยไม่ต้อง Restart Server
        </BlogParagraph>
        <BlogParagraph>
          แก้แค่ข้างใน Method เดิม Standard HotSwap ก็มักจะพอแล้ว ถ้าจะเปลี่ยนโครงสร้าง Class ค่อยพิจารณา Enhanced HotSwap
          ที่ตั้งค่ายุ่งกว่าและมีข้อจำกัดเพิ่มขึ้น ส่วน <Code>plugin.yml</Code>, Dependency หรือ Plugin Lifecycle
          ก็ยังต้องจัดการด้วยวิธีอื่นหรือ Restart เหมือนเดิม
        </BlogParagraph>
        <BlogParagraph>
          สุดท้ายแล้ว HotSwap ไม่ได้มีไว้ให้บอกลาการ Restart Server ไปตลอดกาลหรอก แต่มันช่วยตัดรอบ Restart
          ที่ไม่จำเป็นระหว่างพัฒนาออกไปได้เยอะ แก้โค้ด ลองผล แล้วกลับไปทำต่อได้ไวขึ้น แค่นี้การทำ Plugin
          ก็สนุกและลื่นขึ้นกว่าเดิมเยอะแล้ว
        </BlogParagraph>
        <BlogCallout icon={Info} color="blue" title="ก่อนเอาไปทำตาม">
          โพสต์นี้เน้นเล่าแนวคิดและวิธีตั้งค่า ส่วนข้อความในเกมเป็นตัวอย่างผลลัพธ์ที่คาดหวัง
          ไม่ใช่ผลทดสอบ End-to-End บน Paper 26.3 ที่รันยืนยันแล้ว ก่อนทำตามอย่าลืมเช็กเวอร์ชัน Paper, Java, Gradle
          และ IntelliJ IDEA ให้ตรงกับเครื่องที่ใช้ด้วยนะ
        </BlogCallout>
      </BlogSection>

      <BlogSection title="อ้างอิง">
        <BlogParagraph>อ้างอิง ณ 20 ธันวาคม 2026 (Paper 26.3 Build #277 Stable)</BlogParagraph>
        <BlogList
          ordered
          items={[
            <BlogLink href={LINKS.paperDownloads}>PaperMC — Paper Downloads (26.3 Build #277 Stable)</BlogLink>,
            <BlogLink href={LINKS.paperInternals}>PaperMC — Minecraft internals: Mojang-mapped servers</BlogLink>,
            <BlogLink href={LINKS.paperDebugging}>PaperMC — Debugging your plugin</BlogLink>,
            <BlogLink href={LINKS.paperProjectSetup}>PaperMC — Project setup</BlogLink>,
            <BlogLink href={LINKS.paperGettingStarted}>PaperMC — Getting started (Java compatibility)</BlogLink>,
            <BlogLink href={LINKS.paperCommands}>PaperMC — Commands</BlogLink>,
            <BlogLink href={LINKS.paperLifecycle}>PaperMC — Lifecycle API</BlogLink>,
            <BlogLink href={LINKS.paperPluginYml}>PaperMC — plugin.yml</BlogLink>,
            <BlogLink href={LINKS.paperUserdev}>PaperMC — paperweight-userdev</BlogLink>,
            <BlogLink href={LINKS.jbHotswap}>JetBrains — HotSwap in IntelliJ IDEA</BlogLink>,
            <BlogLink href={LINKS.jbExecutionFlow}>JetBrains — Alter the program's execution flow</BlogLink>,
            <BlogLink href={LINKS.jbr}>JetBrains — JetBrains Runtime</BlogLink>,
            <BlogLink href={LINKS.runTask}>jpenilla — run-task</BlogLink>,
            <BlogLink href={LINKS.runPaperPortal310}>Gradle Plugin Portal — run-paper 3.1.0</BlogLink>,
            <BlogLink href={LINKS.jvmti}>Oracle — JVM Tool Interface (Java 21)</BlogLink>,
            <BlogLink href={LINKS.jdwp}>Oracle — Java Debug Wire Protocol (Java 21)</BlogLink>,
            <BlogLink href={LINKS.jdi}>Oracle — JDI VirtualMachine (Java 21)</BlogLink>,
            <BlogLink href={LINKS.jbDcevm}>JetBrains — DCEVM setup in IntelliJ</BlogLink>,
            <BlogLink href={LINKS.hotswapAgentRepo}>HotswapProjects — Hotswap Agent</BlogLink>,
            <BlogLink href={LINKS.hotswapAgentSite}>HotswapAgent — Supported changes and JBR versions</BlogLink>,
            <BlogLink href={LINKS.hotswapAgentQuickStart}>HotswapAgent — Quick Start JDK 17+</BlogLink>,
            <BlogLink href={LINKS.runTaskWiki}>jpenilla — Run Tasks and Java toolchains</BlogLink>,
          ]}
        />
      </BlogSection>
    </>
  )
}
