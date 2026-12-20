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
  no as noPill,
  partial,
  yes as yesPill,
} from './-shared'

const yes = (text = 'Supported') => yesPill(text)
const no = (text = 'Not supported') => noPill(text)

export default function PaperHotSwapEn() {
  const D = DIAGRAMS.en
  return (
    <>
      <BlogSection>
        <BlogLead>
          If you've ever built a Minecraft plugin with PaperMC, you know this loop. Change one line, then build, drop the JAR
          in, restart the server, and hop back into the game to try again.
        </BlogLead>
        <BlogParagraph>
          The first few rounds are fine. But do it enough times and you slowly lose your rhythm. Every time you wait for the
          server to come back up, a bit of your focus goes with it.
        </BlogParagraph>
        <BlogParagraph>
          On the web side we have tools like Vite with {b('Hot Module Replacement (HMR)')}: change something and see it
          instantly. So I started wondering, does Minecraft have anything like that?
        </BlogParagraph>
        <BlogParagraph>
          I went digging, and the answer is {b('yes')}. Java has a JVM feature called {b('HotSwap')} that can swap out the
          code of a running plugin without restarting the server. There's one catch: the change has to be one the JVM
          actually supports.
        </BlogParagraph>
        <BlogParagraph>
          So this post walks through how HotSwap works, what to set up in PaperMC and IntelliJ IDEA, and then a small plugin
          we'll edit live while the server keeps running.
        </BlogParagraph>
        <BlogCallout icon={Info} color="blue" title="Versions used in this post">
          As of December 20, 2026, this uses {b('Paper 26.3 Build #277 (Stable)')} and {b('Java 25')}. The PaperMC Downloads
          page also lists 26.4.1, but it's still Experimental, so I didn't build the tutorial on it (
          <BlogLink href={LINKS.paperDownloads}>Paper Downloads</BlogLink>,{' '}
          <BlogLink href={LINKS.paperGettingStarted}>PaperMC Java requirements</BlogLink>).
        </BlogCallout>
      </BlogSection>

      <BlogSection title="So can PaperMC really HotSwap?">
        <BlogParagraph>
          It can, but let's get one thing straight first: {b("PaperMC doesn't have its own plugin hot reload system")}, the
          kind where you press a button and the whole plugin reloads.
        </BlogParagraph>
        <BlogParagraph>
          What Paper does is run the server with Mojang mappings so it matches your dev environment. The{' '}
          <BlogLink href={LINKS.paperInternals}>PaperMC Minecraft internals docs</BlogLink> say a Mojang-mapped server makes
          debugging easier and lets you HotSwap plugins, and Paper has used a Mojang-mapped runtime by default since 1.20.5.
        </BlogParagraph>
        <BlogParagraph>The thing actually swapping classes isn't Paper, though. Roughly, the jobs split like this:</BlogParagraph>
        <BlogList
          items={[
            <>
              {b('PaperMC')} keeps class and method names at dev time closer to what runs, which makes HotSwap smoother
            </>,
            <>
              {b('The JVM')} does the class redefinition, replacing the bytecode of a class that's already loaded
            </>,
            <>
              {b('IntelliJ IDEA')} tells it to reload classes through the debugger after you recompile
            </>,
          ]}
        />
        <BlogParagraph>
          So if your plugin only uses the regular Paper API, you don't need any hot reload plugin on the server, and you
          don't need NMS or <Code>paperweight-userdev</Code> either. That's all it takes for standard HotSwap.
        </BlogParagraph>
        <BlogParagraph>
          How far HotSwap can go is something I'll get into later. First, some vocabulary, because a few of these names are
          close enough to be confusing.
        </BlogParagraph>
      </BlogSection>

      <BlogSection title="Hot reload, HotSwap, /reload: similar names, different things">
        <BlogParagraph>
          A lot of people probably assume <Code>/reload</Code> is the answer here, but each of these works in a completely
          different way. Here's a quick table so you don't reach for the wrong one:
        </BlogParagraph>
        <BlogTable
          head={['Method', 'What it does', 'Can it replace HotSwap?']}
          rows={[
            ['Restart the server', 'Stops and starts the JVM, so plugins load from the new JAR', partial('Yes, but you restart')],
            [<Code>/reload</Code>, 'Tries to reload plugins and other parts of the server', no('Not recommended')],
            [<Code>/paper reload</Code>, 'Reloads part of the Paper configuration', no('No')],
            ['Standard JVM HotSwap', 'Swaps method bodies of loaded classes through the debugger', yes('Yes')],
            ['Enhanced HotSwap', 'A runtime that can change class structure, plus an agent', yes('More than standard')],
            ['Configuration reload', 'The plugin rereads its config through code you wrote', partial('Config values only')],
          ]}
        />
        <BlogCallout icon={TriangleAlert} color="red" title="/reload is not HotSwap">
          Paper says clearly that <Code>/reload</Code> is deprecated for removal and recommends restarting the server to
          update plugins. <Code>/paper reload</Code> is an unsupported command that only reloads part of the Paper
          configuration. It doesn't reload plugins, and it doesn't reload <Code>spigot.yml</Code>.
        </BlogCallout>
        <BlogParagraph>
          In short: to change {b('Java code')} while developing, use debugger HotSwap. If you want the plugin to reread{' '}
          <Code>config.yml</Code>, you have to write that reload step yourself, for example by calling{' '}
          <Code>reloadConfig()</Code> and pushing the new values into whatever variables or systems use them.
        </BlogParagraph>
        <BlogParagraph>
          More in <BlogLink href={LINKS.paperCommands}>PaperMC Commands</BlogLink> and{' '}
          <BlogLink href={LINKS.paperLifecycle}>PaperMC Lifecycle API</BlogLink>.
        </BlogParagraph>
      </BlogSection>

      <BlogSection title="How does HotSwap work under the hood?">
        <BlogParagraph>
          Normally, when you compile Java, your code becomes bytecode in <Code>.class</Code> files, and a class loader then
          loads those classes into the JVM.
        </BlogParagraph>
        <BlogParagraph>
          With HotSwap, instead of shutting the server down and starting a new JVM, the debugger sends the freshly compiled
          classes over so the JVM can redefine the ones it already has loaded. That step is called{' '}
          {b('class redefinition')}, and it runs as a loop like this:
        </BlogParagraph>
        <BlogDiagram chart={D.HOTSWAP_FLOW} caption="Edit → compile → send through the debugger → the JVM swaps the class → try it in game" />
        <BlogParagraph>
          There are three terms you might run into in the docs: Java Debug Interface (JDI), Java Debug Wire Protocol (JDWP)
          and JVM Tool Interface (JVMTI). No need to memorize them yet. Just know they're what let a debugger talk to and
          control the JVM.
        </BlogParagraph>
        <BlogParagraph>
          The neat part is that standard HotSwap doesn't recreate your objects. Values in fields and static state stay
          exactly as they were; changing the code doesn't reset them. One thing to keep in mind: if a method is in the
          middle of running on the call stack when you HotSwap, that run finishes with the old code.
        </BlogParagraph>
        <BlogParagraph>
          If you want to go deeper, see Oracle's <BlogLink href={LINKS.jdi}>JDI VirtualMachine</BlogLink>,{' '}
          <BlogLink href={LINKS.jdwp}>JDWP Specification</BlogLink> and{' '}
          <BlogLink href={LINKS.jvmti}>JVMTI Specification</BlogLink>.
        </BlogParagraph>
      </BlogSection>

      <BlogSection title="Getting set up">
        <BlogParagraph>
          Let's check versions first. I went with a stable Paper release as the starting point so you're following along on
          something that's actually shipped.
        </BlogParagraph>
        <BlogTable
          head={['Tool', 'Version / details']}
          rows={[
            ['Minecraft Java Edition / Paper', '26.3 / Build #277 (Stable)'],
            ['Java Development Kit', '25'],
            ['IDE', 'IntelliJ IDEA'],
            ['Build tool', 'Gradle 9.7+ (via the Gradle Wrapper)'],
            ['Gradle plugin', <Code>xyz.jpenilla.run-paper 3.1.0</Code>],
            ['Paper API', <Code>26.3.build.277-stable</Code>],
            ['Debug port', '5005 (localhost only)'],
          ]}
        />
        <BlogParagraph>
          Two things to remember. First, Paper 26.1 and up needs Java 25, per the{' '}
          <BlogLink href={LINKS.paperGettingStarted}>PaperMC Java version table</BlogLink>. Second,{' '}
          <Code>run-paper</Code> 3.1.0 needs Gradle 9.7 or newer; you can check on the{' '}
          <BlogLink href={LINKS.runPaperPortal}>Gradle Plugin Portal</BlogLink> and in the{' '}
          <BlogLink href={LINKS.runTaskReleases}>run-task releases</BlogLink>.
        </BlogParagraph>
        <BlogCallout icon={Lightbulb} color="yellow" title="Want to try Paper 26.4.1 Experimental?">
          Go for it, but change <Code>minecraftVersion</Code>, the Paper API dependency and <Code>api-version</Code> so they
          all match. And remember it's still Experimental, not the stable base this post uses.
        </BlogCallout>
      </BlogSection>

      <BlogSection eyebrow="Step 01" color="blue" title="Create a Gradle project">
        <BlogParagraph>
          Open IntelliJ IDEA and create a Java project with Gradle and the Kotlin DSL, then set the project SDK to JDK 25.
          That's enough to start laying things out. The project ends up looking like this:
        </BlogParagraph>
        <BlogCode code={PROJECT_TREE} />
        <BlogParagraph>
          <Code>settings.gradle.kts</Code>
        </BlogParagraph>
        <BlogCode language="kotlin" code={SETTINGS_GRADLE} />
        <BlogParagraph>
          Create the wrapper once with Gradle 9.7 or newer: <Code>gradle wrapper --gradle-version 9.7</Code>, then commit{' '}
          <Code>gradlew</Code>, <Code>gradlew.bat</Code>, <Code>gradle/wrapper/gradle-wrapper.jar</Code> and{' '}
          <Code>gradle-wrapper.properties</Code> along with the project.
        </BlogParagraph>
        <BlogParagraph>
          <Code>build.gradle.kts</Code>
        </BlogParagraph>
        <BlogCode language="kotlin" code={BUILD_GRADLE} />
        <BlogParagraph>
          The thing that makes life a lot easier here is <Code>run-paper</Code>. It downloads Paper and starts a development
          server with the plugin built from your project, so you don't have to hunt down a server JAR or copy the plugin over
          every time.
        </BlogParagraph>
        <BlogParagraph>
          Another nice touch: <Code>run-task</Code> sets <Code>disable.watchdog=true</Code> for <Code>RunServer</Code> by
          default, so the watchdog won't kill the server while you're paused on a breakpoint. If you start Paper yourself with{' '}
          <Code>java -jar</Code> and need to sit on a breakpoint for a while, add <Code>-Ddisable.watchdog=true</Code>{' '}
          yourself. Development servers only, never production.
        </BlogParagraph>
        <BlogParagraph>
          More reading: <BlogLink href={LINKS.runTask}>run-task</BlogLink>,{' '}
          <BlogLink href={LINKS.runPaperPortal310}>Gradle Plugin Portal</BlogLink> and{' '}
          <BlogLink href={LINKS.paperProjectSetup}>Paper Project Setup</BlogLink>.
        </BlogParagraph>
      </BlogSection>

      <BlogSection eyebrow="Step 02" color="red" title="Make a small demo plugin">
        <BlogParagraph>
          Let's build a tiny plugin with a <Code>/hotdemo</Code> command that replies with a message and a counter of how
          many times it's been called. That way two things are easy to see: whether the message really changes after an edit,
          and whether the counter in memory keeps counting from where it was.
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
          I'm using a Bukkit-compatible <Code>plugin.yml</Code> here, which Paper already supports.{' '}
          <Code>paper-plugin.yml</Code> is a separate system that registers commands differently. For a small demo like this,{' '}
          <Code>plugin.yml</Code> is the most straightforward.
        </BlogParagraph>
      </BlogSection>

      <BlogSection eyebrow="Step 03" color="yellow" title="Start Paper with JDWP">
        <BlogParagraph>On macOS/Linux:</BlogParagraph>
        <BlogCode language="bash" code="./gradlew runServer" />
        <BlogParagraph>On Windows:</BlogParagraph>
        <BlogCode language="powershell" code=".\gradlew.bat runServer" />
        <BlogParagraph>
          If the server won't start the first time, check <Code>eula.txt</Code> in the development server's folder first. You
          need to accept the Minecraft EULA by changing the value as the file describes, then start the server again.
        </BlogParagraph>
        <BlogParagraph>
          If you're not using <Code>run-paper</Code>, you can also start a Paper JAR that has the plugin installed straight
          from Java (swap <Code>paper.jar</Code> for your actual file name):
        </BlogParagraph>
        <BlogCode language="bash" code={JAVA_JAR_COMMAND} />
        <BlogTable
          head={['JDWP parameter', 'Meaning']}
          rows={[
            [<Code>transport=dt_socket</Code>, 'Talk to the debugger over a socket'],
            [<Code>server=y</Code>, 'The JVM waits for a debugger connection'],
            [<Code>suspend=n</Code>, "The server starts right away without waiting for the debugger"],
            [<Code>address=127.0.0.1:5005</Code>, 'Opens the debug port for local connections only'],
          ]}
        />
        <BlogParagraph>If it's set up right, you'll see this line in the console when the server starts:</BlogParagraph>
        <BlogCode code="Listening for transport dt_socket at address: 5005" />
        <BlogCallout icon={ShieldAlert} color="red" title="Don't expose the debug port to the internet">
          Use the debug port on development servers only, and never open JDWP with <Code>address=*:5005</Code>. Anyone who
          can attach a debugger can inspect and control the JVM. If you need to debug across machines, use a private,
          authorized channel like an SSH tunnel and keep the bind on loopback.
        </BlogCallout>
      </BlogSection>

      <BlogSection eyebrow="Step 04" color="green" title="Attach IntelliJ IDEA to the server">
        <BlogList
          ordered
          items={[
            <>
              Go to <Code>{'Run > Edit Configurations...'}</Code>
            </>,
            <>
              Click <Code>+</Code> and choose <Code>Remote JVM Debug</Code>
            </>,
            <>
              Name it <Code>Paper Debug</Code>
            </>,
            <>
              Pick Attach mode, set the host to <Code>localhost</Code> and the port to <Code>5005</Code>
            </>,
            "If the IDE asks for a module or classpath, choose the plugin's module",
            'Click Apply, then OK',
            <>
              While the Paper server is running, select <Code>Paper Debug</Code> and hit Debug
            </>,
          ]}
        />
        <BlogParagraph>
          Once it connects, IntelliJ opens a debug session attached to the Paper server's existing JVM. It doesn't start a
          second server. That matters, because you want to debug the server that's actually running your plugin.
        </BlogParagraph>
        <BlogParagraph>
          For screenshots of the setup, see{' '}
          <BlogLink href={LINKS.paperDebuggerSetup}>PaperMC – Debugging your plugin</BlogLink>.
        </BlogParagraph>
      </BlogSection>

      <BlogSection eyebrow="Step 05" color="blue" title="Set up HotSwap in IntelliJ IDEA">
        <BlogParagraph>Head to this menu:</BlogParagraph>
        <BlogCode code={INTELLIJ_HOTSWAP_PATH} />
        <BlogParagraph>and set it up roughly like this:</BlogParagraph>
        <BlogTable
          head={['Setting', 'Value']}
          rows={[
            ['Build project before reloading classes', 'Enabled'],
            ['Reload classes after compilation', 'Always'],
            ['Suggest HotSwap in the editor when code is modified', 'Enabled (if your version has it)'],
          ]}
        />
        <BlogParagraph>Once you've edited the code, there are a few ways to push the new classes to the server. Any of them works:</BlogParagraph>
        <BlogList
          items={[
            <>
              Click <Code>Apply HotSwap</Code> when it pops up in the editor
            </>,
            <>
              Use <Code>{'Run > Debugging Actions > Reload Changed Classes'}</Code>
            </>,
            <>
              Run <Code>{'Build > Build Project'}</Code> and let the debugger load the classes once compilation finishes
            </>,
          ]}
        />
        <BlogParagraph>
          If you want it to build every time you save, try <Code>{'Settings > Tools > Actions on Save > Build project'}</Code>{' '}
          and also look at the auto-make while the app is running option under Advanced Settings. Menu names can differ a bit
          between IntelliJ IDEA versions and depending on whether Gradle does the building.
        </BlogParagraph>
        <BlogCallout icon={Lightbulb} color="yellow" title="Do it by hand once first">
          Don't turn on auto-build right away. Click Apply HotSwap yourself once so you know the debugger is attached to the
          right JVM and the code really compiles. Once everything works, turning on auto-build is easy. Also, picking{' '}
          <Code>Always</Code> on its own doesn't mean your code gets compiled every time you hit save.
        </BlogCallout>
        <BlogParagraph>
          More in JetBrains' <BlogLink href={LINKS.jbHotswap}>HotSwap in IntelliJ IDEA</BlogLink> and{' '}
          <BlogLink href={LINKS.jbAutoReload}>Automatic reload</BlogLink>.
        </BlogParagraph>
      </BlogSection>

      <BlogSection title="Let's try it: change code without leaving the game">
        <BlogParagraph>
          Open Minecraft Java Edition 26.3 and join the development server at <Code>localhost</Code>. (The game port is still
          25565 as usual; 5005 belongs to the debugger, not the game.)
        </BlogParagraph>
        <BlogParagraph>
          Type <Code>/hotdemo</Code> in chat twice. You should see something like:
        </BlogParagraph>
        <BlogCode
          code={`Version 1 | Count: 1
Version 1 | Count: 2`}
        />
        <BlogParagraph>
          Now switch back to IntelliJ and change only the line that sends the message in <Code>onCommand()</Code>:
        </BlogParagraph>
        <BlogCode language="java" code={'sender.sendMessage("Version 2 - HotSwap! | Count: " + count);'} />
        <BlogParagraph>
          Hit Apply HotSwap or Reload Changed Classes, wait for it to compile and redefine, then go back to the game. No need
          to disconnect or rejoin. Type <Code>/hotdemo</Code> again.
        </BlogParagraph>
        <BlogParagraph>If everything goes to plan, the message should now be:</BlogParagraph>
        <BlogCode code="Version 2 - HotSwap! | Count: 3" />
        <BlogParagraph>If you get that, you've just seen the two things that matter:</BlogParagraph>
        <BlogList
          ordered
          items={[
            <>
              {b('Code replacement')}: the message went from Version 1 to Version 2 while the server stayed up
            </>,
            <>
              {b('State preservation')}: the counter kept going from 2 to 3 instead of starting over at 1
            </>,
          ]}
        />
        <BlogParagraph>
          I picked a <Code>/hotdemo</Code> command over <Code>PlayerJoinEvent</Code> because it's easier to test repeatedly.
          You don't have to leave and rejoin every time just to fire the event.
        </BlogParagraph>
        <BlogCallout icon={Info} color="blue" title="Note">
          The console and in-game messages above are the expected output from the example, not results measured on a
          running server.
        </BlogCallout>
      </BlogSection>

      <BlogSection title="How far does standard HotSwap go?">
        <BlogParagraph>
          This is probably the most important part of the post. The word HotSwap makes it sound like you can change anything
          without a restart, but with standard JVM HotSwap through IntelliJ IDEA the line is pretty clear:{' '}
          {b("you can change what's inside an existing method, but not the shape of the class")}.
        </BlogParagraph>
        <BlogTable
          head={['Change', 'Standard JVM HotSwap', 'Notes']}
          rows={[
            ['Change text or a constant in an existing method', yes(), <>e.g. changing the <Code>/hotdemo</Code> reply</>],
            [<>Change an <Code>if/else</Code> or other logic in an existing method</>, yes(), 'Compile, then reload classes through the debugger'],
            ['Edit a method of a listener that is already registered', yes(), 'The next call uses the new code, once the old frame leaves the call stack'],
            ['Add / remove a method', no(), 'Changes the class structure'],
            ['Add / remove a field', no(), 'Including static fields'],
            ['Change a method signature or return type', no(), 'Needs enhanced HotSwap or a restart'],
            ['Change the superclass / interfaces or class structure', no(), 'Changes the class schema'],
            [
              'Add a lambda or anonymous class that creates new class structure',
              no('Not if the structure changes'),
              'Even if the edit looks like it stays inside the same method',
            ],
            [<Code>plugin.yml</Code>, no(), "It isn't bytecode, and it's read when the plugin loads"],
            [<Code>config.yml</Code>, partial("Won't reload on its own"), 'You have to reload the config and update the values in use yourself'],
            ['Add a new listener or scheduler task', partial("Won't do it for you"), 'You need code that registers it and makes that part run'],
            [<>Call <Code>onEnable()</Code> / <Code>onDisable()</Code> again</>, partial("Won't do it for you"), "HotSwap doesn't restart the plugin lifecycle"],
            ['Change a dependency or an already loaded JAR', no(), 'Build and restart to load the new dependency'],
          ]}
        />
        <BlogParagraph>
          Worth repeating: if the method you changed is in the middle of running on the call stack, the new code won't take
          over that run. It has to finish first, and the next call gets the new method body.
        </BlogParagraph>

        <BlogSubheading>What about listeners and schedulers?</BlogSubheading>
        <BlogParagraph>Two separate cases:</BlogParagraph>
        <BlogList
          items={[
            "If the listener is already registered and you only change the body of an existing event handler, the next call gets the new code",
            <>
              If you add a new listener or scheduler task, or change the registration step to register something new, HotSwap
              won't go back and call <Code>onEnable()</Code> for you. You need an explicit way to run that registration step,
              or just restart.
            </>,
          ]}
        />

        <BlogSubheading>
          And <Code>config.yml</Code>?
        </BlogSubheading>
        <BlogParagraph>
          A config file isn't a Java class, so standard HotSwap doesn't reload it. If you want to reload it, write a command
          or mechanism for it yourself, such as calling <Code>reloadConfig()</Code>, reading the new values, and updating any
          values cached in other objects. If your plugin copied values into variables back in <Code>onEnable()</Code>,
          calling <Code>reloadConfig()</Code> alone might not be enough.
        </BlogParagraph>
        <BlogParagraph>
          These limits come from <BlogLink href={LINKS.jbLimitations}>JetBrains – HotSwap limitations</BlogLink> and{' '}
          <BlogLink href={LINKS.jbHotswap}>HotSwap in IntelliJ IDEA</BlogLink>.
        </BlogParagraph>
      </BlogSection>

      <BlogSection title="Changing class structure too: enhanced HotSwap">
        <BlogParagraph>
          If you're only changing logic or text inside an existing method, {b('standard HotSwap is enough')}. No need to
          install JBR or HotswapAgent.
        </BlogParagraph>
        <BlogParagraph>
          But if you want to add or remove methods, fields or classes while the server is running, you need{' '}
          {b('enhanced class redefinition')}. That takes a runtime that supports it, and possibly HotswapAgent to handle the
          framework and resource side. Let's separate the roles first:
        </BlogParagraph>
        <BlogList
          items={[
            <>
              {b('JBR with enhanced class redefinition enabled, or DCEVM')}: a runtime that lets the JVM change class structure
              beyond what standard HotSwap allows. Pick one; you don't need to stack JBR and DCEVM.
            </>,
            <>
              {b('HotswapAgent')}: an agent that handles reloading at the framework and resource level, with plugins for some
              frameworks. On its own it can't make a regular JVM change class structure; it has to run on a supporting
              runtime.
            </>,
            <>
              {b('IntelliJ IDEA')}: still the debugger that triggers the class reload, but make sure the Paper server really is
              running on the runtime with enhanced HotSwap set up.
            </>,
          ]}
        />

        <BlogSubheading>What does enhanced HotSwap add?</BlogSubheading>
        <BlogParagraph>
          According to the HotswapAgent docs, paired with a runtime that supports enhanced class redefinition, like JBR or
          DCEVM, you can change a lot more than with standard HotSwap:
        </BlogParagraph>
        <BlogTable
          head={['Change', 'Standard JVM HotSwap', 'Enhanced runtime + HotswapAgent']}
          rows={[
            ['Change a method body', yes(), yes()],
            ['Add / remove / change methods', no(), yes()],
            ['Add / remove / change fields', no(), yes()],
            ['Add / remove classes, including anonymous classes', no(), yes()],
            ['Add / remove enum values', no(), yes()],
            ['Static members and initialization', partial('Limited'), yes('HotswapAgent helps')],
            ['Change the class hierarchy, e.g. the superclass', no(), no()],
            [
              <>
                Reload <Code>plugin.yml</Code> and Paper's plugin lifecycle
              </>,
              no(),
              partial('Not guaranteed / up to you'),
            ],
          ]}
        />
        <BlogParagraph>
          “Supported” on the enhanced side means what HotswapAgent lists for supporting runtimes. It doesn't mean every change
          will be trouble-free with every Paper plugin or every Java version. You still need compatible JBR/DCEVM and agent
          releases, and to test with your own plugin.
        </BlogParagraph>
        <BlogCallout icon={TriangleAlert} color="yellow" title="Limits that still apply">
          Changing the class hierarchy, such as swapping the superclass or removing an interface, is still a limitation
          listed in the HotswapAgent docs. Framework and resource reloading only works where the agent has a plugin or
          configuration for it, and it doesn't mean Paper will register listeners or schedulers, or call{' '}
          <Code>onEnable()</Code> again, on its own.
        </BlogCallout>

        <BlogSubheading>Setting it up with Paper 26.3 / Java 25</BlogSubheading>
        <BlogParagraph>
          Since this post uses Java 25, pick a JBR 25 that HotswapAgent lists as supported, and follow the HotswapAgent Quick
          Start for JDK 17 and up. Normally you don't need to install DCEVM on top.
        </BlogParagraph>
        <BlogList
          ordered
          items={[
            <>
              Download JBR 25 for your OS from <BlogLink href={LINKS.jbrReleases}>JetBrains Runtime Releases</BlogLink>
            </>,
            <>
              Download a compatible HotswapAgent from{' '}
              <BlogLink href={LINKS.hotswapAgentReleases}>HotswapAgent Releases</BlogLink>
            </>,
            <>
              Put the agent at <Code>{'<JBR_HOME>/lib/hotswap/hotswap-agent.jar'}</Code>, named{' '}
              <Code>hotswap-agent.jar</Code> as the docs require
            </>,
            <>
              Point the Gradle <Code>runServer</Code> task at JBR 25 as its Java launcher
            </>,
            'Add the JVM options for enhanced redefinition, HotswapAgent and JDWP',
            'Restart the development server once so it comes up on the new runtime and agent, then attach the IntelliJ debugger',
          ]}
        />
        <BlogParagraph>The JVM options:</BlogParagraph>
        <BlogCode code={ENHANCED_JVM_OPTIONS} />
        <BlogParagraph>
          In <Code>build.gradle.kts</Code> that looks like:
        </BlogParagraph>
        <BlogCode language="kotlin" code={ENHANCED_GRADLE} />
        <BlogParagraph>Check that Gradle can see the JBR toolchain:</BlogParagraph>
        <BlogCode language="bash" code="./gradlew -q javaToolchains" />
        <BlogParagraph>
          On Windows, use <Code>gradlew.bat -q javaToolchains</Code>.
        </BlogParagraph>
        <BlogCallout icon={Info} color="blue" title="What about DCEVM?">
          DCEVM is another approach/runtime for enhanced class redefinition. It isn't another name for HotswapAgent, and it
          isn't something you always install alongside JBR. JetBrains' guide to setting up DCEVM in IntelliJ lists JBR 17/21,
          while the HotswapAgent site currently has Quick Starts for JBR 17, 21 and 25. On Paper 26.3 / Java 25, follow the
          HotswapAgent guide for JBR 25 and check the release you pick.
        </BlogCallout>
        <BlogParagraph>
          For typical Paper plugins I'd start with standard HotSwap. Enhanced HotSwap is for when you really do need to change
          class structure, and you should always try it on a development server that's separate from production.
        </BlogParagraph>
        <BlogParagraph>
          More reading: <BlogLink href={LINKS.hotswapAgentSite}>HotswapAgent – Features and JBR setup</BlogLink>,{' '}
          <BlogLink href={LINKS.hotswapAgentQuickStart}>HotswapAgent – Quick Start JDK 17+</BlogLink>,{' '}
          <BlogLink href={LINKS.jbDcevm}>JetBrains – DCEVM setup</BlogLink>.
        </BlogParagraph>
      </BlogSection>

      <BlogSection title="Stuck? Check these first">
        <BlogTable
          head={['Problem', 'What to check']}
          rows={[
            ['Connection refused', 'Is the Paper server running? Did the JDWP argument reach the server JVM? Do host and port match?'],
            ['Port already in use', 'Is another JVM already on port 5005? Or change the port on both the server and the IDE'],
            [
              'Loaded classes are up to date. Nothing to reload.',
              'Did it compile? Is Build before reloading on? Is the IDE pointed at the right module?',
            ],
            ['Scheme change / Operation not supported', 'Did you add a field or method, or change a signature, that the JVM can\'t handle?'],
            ['HotSwap succeeded but nothing changed', 'Call the method again, and check the class loader, the artifact the server runs, and that mappings match'],
            [<Code>Unrecognized VM option 'AllowEnhancedClassRedefinition'</Code>, 'Is the server running on a supporting JBR build rather than a standard JDK?'],
            ['Auto HotSwap does nothing', 'Check auto-build and set Reload classes after compilation to Always; Ask mode may skip background builds'],
            ['Server stops ticking while debugging', 'Sitting on a breakpoint too long can trigger the Paper watchdog or a client timeout'],
          ]}
        />
        <BlogParagraph>
          If you need to keep the server paused on a breakpoint for a long time, PaperMC has the JVM option{' '}
          <Code>-Ddisable.watchdog=true</Code> for development servers. Don't use it in production: the watchdog is there to
          catch servers that are genuinely stuck, and turning it off doesn't prevent client timeouts anyway.
        </BlogParagraph>
        <BlogParagraph>
          If your plugin uses NMS, or has remapping, shading or obfuscation in the mix, double-check that the classes the IDE
          compiles match the classes the server actually loads. If you use paperweight-userdev, read the{' '}
          <BlogLink href={LINKS.paperUserdev}>userdev docs</BlogLink> and pick the Mojang-mapped artifact for your version.
        </BlogParagraph>
      </BlogSection>

      <BlogSection title="Can you use HotSwap in production?">
        <BlogParagraph>
          Personally, I wouldn't. HotSwap only changes the code running inside the JVM. It doesn't touch the JAR the server
          will load next time it starts, and the state in memory might not line up with the new code either.
        </BlogParagraph>
        <BlogParagraph>
          The safer route is to use HotSwap while developing and testing. For production updates, build, test, back up as
          needed, then deploy the JAR and restart on a plan.
        </BlogParagraph>
        <BlogParagraph>
          If all you want to change on a live server is messages, prices or other settings, consider building a config
          reload into the plugin, e.g. calling <Code>reloadConfig()</Code> and validating values before using them. That's a
          much better fit than attaching a debugger to production.
        </BlogParagraph>
      </BlogSection>

      <BlogSection title="Summary: what works, what doesn't, and what to pick">
        <BlogParagraph>
          If you remember one table from this post, make it this one. It separates what standard JVM HotSwap can do, what
          needs an enhanced runtime, and what isn't HotSwap's job at all.
        </BlogParagraph>
        <BlogTable
          head={['What you want to do', 'Standard', 'Enhanced + agent', 'What to use']}
          rows={[
            ['Change logic / text in an existing method', yes(), yes(), 'Start with standard HotSwap'],
            ['Change the body of an already registered listener', yes(), yes(), 'Standard works if it is the same method'],
            ['Add / remove methods or fields', no(), yes(), 'Enhanced HotSwap, and check compatibility'],
            ['Add / remove classes or enum values', no(), yes(), 'Enhanced HotSwap, and check compatibility'],
            ['Change the superclass / class hierarchy', no(), no(), 'Restructure, then restart'],
            [<><Code>plugin.yml</Code> / metadata</>, no(), no(), 'Rebuild and restart'],
            [
              <Code>config.yml</Code>,
              partial("Won't reload on its own"),
              partial("Won't reload on its own"),
              <>
                Write your own config reload, e.g. <Code>reloadConfig()</Code>, and update cached values
              </>,
            ],
            ['Add a new listener or scheduler', partial("Won't register it"), partial("Won't register it"), 'Run the registration step yourself, or restart'],
            [<>Run <Code>onEnable()</Code> again</>, partial("Won't do it for you"), partial("Won't do it for you"), 'Handle the lifecycle yourself, or restart'],
            ['Change a dependency / library', no(), partial('Not guaranteed'), 'Build and restart'],
          ]}
        />
        <BlogParagraph>Or if you don't feel like reading the table, this diagram covers it:</BlogParagraph>
        <BlogDiagram chart={D.CHOOSE_FLOW} caption="Pick the approach based on what you changed" />

        <BlogSubheading>If you're just starting out</BlogSubheading>
        <BlogList
          ordered
          items={[
            <>
              {b('Changing code inside an existing method')}: use standard JVM HotSwap through IntelliJ IDEA. This is the most
              clearly supported case.
            </>,
            <>
              {b('Adding methods or fields')}: switch to a supporting enhanced runtime, such as JBR with enhanced class
              redefinition or DCEVM, plus HotswapAgent.
            </>,
            <>
              {b(<>Changing <Code>plugin.yml</Code>, dependencies or the plugin lifecycle</>)}: don't expect HotSwap to handle
              it. Build and restart, or write a reload for that specific part.
            </>,
            <>
              {b('Changing config')}: write your own config reload command, and don't forget to update values the plugin has
              already stored in memory.
            </>,
            <>
              {b('Development only')}: keep development and production servers separate, and never expose JDWP to outsiders.
            </>,
          ]}
        />

        <BlogSubheading>Checklist before you try it</BlogSubheading>
        <BlogList
          items={[
            'The Paper server runs on the Java version that Paper release needs',
            <>
              JDWP is open on <Code>127.0.0.1</Code>, on the same port IntelliJ IDEA uses
            </>,
            "IntelliJ IDEA is attached to the JVM of the Paper server you're changing",
            'Recompile before running Reload Changed Classes',
            'With standard HotSwap, only change method bodies of existing classes',
            "If you add methods/fields, use a supporting enhanced runtime and check the agent's log",
            <>
              Don't expect <Code>plugin.yml</Code>, config, listener registration or <Code>onEnable()</Code> to reload on
              their own
            </>,
            'Try it on a development server before using it in your real workflow',
          ]}
        />
      </BlogSection>

      <BlogSection title="Wrapping up">
        <BlogParagraph>
          Back to the question from the start: does Minecraft have hot reload? If you mean HMR where every change shows up
          instantly, not quite. But if you mean editing code and jumping back into the game without restarting, that's{' '}
          {b('absolutely doable')} with JVM HotSwap, and PaperMC's own docs talk about using HotSwap with plugins.
        </BlogParagraph>
        <BlogParagraph>
          All it takes is starting Paper with JDWP, attaching the IntelliJ IDEA debugger, compiling the class you changed, and
          running Reload Changed Classes. If it's a change the JVM supports, the new code is live without a server restart.
        </BlogParagraph>
        <BlogParagraph>
          If you only touch code inside existing methods, standard HotSwap is usually all you need. When you need to change
          class structure, look at enhanced HotSwap, which takes more setup and has more caveats. <Code>plugin.yml</Code>,
          dependencies and the plugin lifecycle still need another approach or a restart.
        </BlogParagraph>
        <BlogParagraph>
          In the end, HotSwap isn't about saying goodbye to server restarts forever. It just cuts out a lot of the
          unnecessary ones while you develop: edit, see the result, keep going. That alone makes building plugins a lot more
          fun and a lot smoother.
        </BlogParagraph>
        <BlogCallout icon={Info} color="blue" title="Before you follow along">
          This post focuses on the concepts and setup. The in-game messages are expected output, not the result of an
          end-to-end test run on Paper 26.3. Before following along, make sure your Paper, Java, Gradle and IntelliJ IDEA
          versions match what's on your machine.
        </BlogCallout>
      </BlogSection>

      <BlogSection title="References">
        <BlogParagraph>As of December 20, 2026 (Paper 26.3 Build #277 Stable)</BlogParagraph>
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
