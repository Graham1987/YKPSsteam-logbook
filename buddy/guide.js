// Each project has a user, a principle, a variable, a measure, a component,
// a design decision, a practical check and a fair test.
export const projects={
 y7_p1:['Natural dyeing|自然染色','someone using the cloth|布料使用者','how folds limit dye contact|折叠如何减少染液接触','fold spacing|折叠间距','pattern repeat width (cm)|重复图案宽度（厘米）','a folded cotton sample|折叠的棉布样片','the balance of light and dark areas|深浅区域的比例','check the symmetry after unfolding|展开后检查对称性','compare two folds on equal pieces of the same cloth|用同种等大的布片比较两种折法'],
 y7_p2:['Felt monster|毛毡小怪兽','a person holding the toy|玩具使用者','why a closed circuit allows current to flow|为什么闭合电路能让电流通过','switch position|开关位置','distance from the thumb to the switch (cm)|拇指到开关的距离（厘米）','a felt face with an LED|带发光二极管的毛毡脸','the expression made by the eyes|眼睛呈现的表情','inspect stitch spacing and loose ends|检查针距和松散的线头','compare how easily the same user finds each switch position|让同一位使用者比较找到不同位置开关的难易度'],
 y7_p3:['AI poem speaker|AI 诗歌音箱','a listener in the room|房间里的听众','how vibration produces sound waves|振动如何产生声波','speaker opening size|音箱开口大小','listening distance (m)|聆听距离（米）','a speaker enclosure|音箱外壳','how the form conveys the poem’s mood|外形如何传达诗歌的情绪','check that openings are clear|检查开口是否通畅','play the same clip at a comfortable volume and compare clarity|用舒适音量播放同一片段并比较清晰度'],
 y7_p4:['Stray cat house|流浪猫小屋','a cat seeking dry shelter|需要避雨的猫','how a sloping surface redirects water|斜面如何引导水流','roof angle|屋顶角度','entrance width (cm)|入口宽度（厘米）','a scale model of the roof|屋顶比例模型','where the entrance faces|入口朝向','check joints and edges on the model|检查模型的接缝和边缘','compare two roof models on the same base without using live animals|在相同底座上比较两种屋顶模型，不使用活体动物'],
 y8_p1:['Knitted pressure mat|针织压力垫','a person stepping onto the mat|踩上垫子的人','how compression changes electrical contact|压缩如何改变电接触','layer thickness|材料层厚度','successful activations in ten trials|十次测试中成功触发的次数','a layered knitted patch|多层针织样片','how texture signals the active area|纹理如何提示感应区域','look for uneven loops|检查线圈是否均匀','compare equal loads at the centre and edge|用相同负载比较中心和边缘'],
 y8_p2:['Motion sensor flower|感应花','a visitor approaching the display|走近展品的访客','how a sensor reading becomes a movement command|传感器读数如何转化为动作指令','trigger distance|触发距离','response time (s)|响应时间（秒）','a moving petal|活动花瓣','how clearly the movement invites interaction|动作能否清晰地引导互动','check clearance with the power off|断电后检查活动空间','approach at the same speed from marked positions|以相同速度从标记位置靠近'],
 y8_otto:['Arduino fundamentals|Arduino 基础','someone using the controls|操作按钮的人','how digital inputs change program state|数字输入如何改变程序状态','timing interval|时间间隔','time between flashes (ms)|闪烁间隔（毫秒）','one input and one output|一个输入与一个输出','how colours communicate state|颜色如何表示状态','compare pin labels with the sketch|核对引脚标签与程序','repeat the same input sequence and log the outputs|重复相同的输入顺序并记录输出'],
 y8_p3:['E-textile book|电子织物书','a reader turning the page|翻页的读者','how a fabric switch completes a circuit|织物开关如何接通电路','contact area|接触面积','contact width (mm)|触点宽度（毫米）','a single interactive page|一个互动页面','where a reader expects to press|读者预期按压的位置','inspect the stitching for unwanted crossings|检查导电线迹是否意外交叉','compare repeated presses on the same spot|对比多次按压同一位置的结果'],
 y8_p4:['Smart home|智能家居','someone entering the model home|进入模型住宅的人','how sensor data drives an actuator|传感器数据如何控制执行器','trigger threshold|触发阈值','distance to the sensor (cm)|到传感器的距离（厘米）','a model door mechanism|模型门机构','how the system signals an action|系统如何提示动作','inspect alignment with power disconnected|断电后检查对齐情况','compare readings just above and below the threshold|比较略高和略低于阈值的读数'],
 y7_extra:['Year 7 extra project|七年级拓展项目','your intended user|目标使用者','how material properties affect function|材料特性如何影响功能','material thickness|材料厚度','sample width (mm)|样品宽度（毫米）','a small material sample|小块材料样品','how shape helps the user|形状如何帮助使用者','compare the edges with your drawing|对照图纸检查边缘','compare two materials of equal size|对比两种等大的材料'],
 y8_extra:['Year 8 extra project|八年级拓展项目','your target user|目标用户','how an input leads to a result|输入如何产生结果','one design parameter|一个设计参数','successful trials as a percentage|成功测试的百分比','one working part|一个功能部件','how the user understands the result|用户如何理解结果','compare the assembly with the plan|对照计划检查装配','repeat a baseline test after one change|改变一个条件后重复基准测试']
};
const stages={
 s1:['User needs|用户需求','Ask {1} about a difficulty before suggesting a solution.|先了解{1}遇到的困难，再考虑方案。','What did {1} actually need?|{1}真正需要什么？','Separate an observation about {1} from a guess.|区分对{1}的实际观察和猜测。'],
 s2:['Scientific inquiry|科学探究','Investigate {2}. Predict before observing.|探究{2}。先预测再观察。','How could changing {3} affect the result?|改变{3}可能如何影响结果？','Use {4} to check your prediction. What surprised you?|用{4}检查预测。有什么出乎意料？'],
 s3:['Design specifications|设计指标','Set a measurable target for {4}.|为{4}设定可测量的目标。','How will {1} decide it works?|{1}怎样判断它是否有效？','Plan a pass or fail test using {4}.|用{4}设计判断是否达标的测试。'],
 s4:['Ideas and sketches|创意草图','Draw two alternatives for {5}.|为{5}画两种方案。','How would you change {6}?|你会如何改变{6}？','Label the trade-off between your two versions of {5}.|标注两种{5}方案各自的优缺点。'],
 s5:['Technical plan|技术计划','Break the work on {5} into ordered steps.|把制作{5}的过程分成有序步骤。','When will you measure {4}?|你会在哪一步测量{4}？','Mark a checkpoint in your plan to {7}.|在计划中设置检查点，记得{7}。'],
 s6:['Workshop safety|工坊安全','Before working on {5}, ask your teacher to check your setup.|制作{5}前请老师检查准备工作。','Which part of making {5} requires supervision?|制作{5}时哪一步需要老师监督？','Stop if unsure. Ask your teacher to demonstrate how to {7}.|不确定时先停下，请老师示范如何{7}。'],
 s7:['Prototype|原型制作','Record one stage of building {5}.|记录制作{5}的一个阶段。','Where does {5} differ from the sketch?|{5}与草图哪里不同？','Add a close-up showing how you managed to {7}.|用特写照片展示你如何{7}。'],
 s8:['Testing and iteration|测试与迭代','For a fair test, {8}.|为了公平测试，请{8}。','What stayed constant when you changed {3}?|改变{3}时哪些条件保持不变？','Compare {4} before and after a single change.|比较只改变一个条件前后的{4}。'],
 s9:['Evaluation|评价与反思','Return to the needs of {1}. What remains difficult?|回顾{1}的需求。还有什么困难？','What does your evidence about {4} show?|有关{4}的证据说明了什么？','Use a test result to justify one improvement to {5}.|用一次测试结果说明如何改进{5}。'],
 r_s:['Science reflection|科学反思','Explain {2} using an observation.|结合观察解释{2}。','What observation helps explain {2}?|哪项观察能帮助解释{2}？','Compare your prediction about {3} with the actual result.|比较你对{3}的预测和实际结果。'],
 r_t:['Technology reflection|技术反思','Name a tool you used for {5}. What did it change?|指出制作{5}时使用的一种工具及其作用。','How did technology help you check {4}?|技术如何帮助你检查{4}？','Trace one input, process and output involved in making {5}.|追踪制作{5}时的一项输入、过程与输出。'],
 r_e:['Engineering reflection|工程反思','Describe a constraint on {5}.|描述{5}的一项限制条件。','What would happen if you changed {3}?|如果改变{3}，会发生什么？','Show one revision to {5} and explain the reason.|展示对{5}的一次修改并解释原因。'],
 r_a:['Art reflection|艺术反思','Discuss {6} using a detail in your sketch.|结合草图细节讨论{6}。','Which visual cue helped {1}?|哪个视觉提示帮助了{1}？','Compare two ways of presenting {5}.|对比展示{5}的两种方法。'],
 r_m:['Maths reflection|数学反思','Record {4} with appropriate units or counts.|用合适的单位或计数记录{4}。','What calculation helps you compare {4}?|什么计算方法能帮你比较{4}？','Show the values, calculation and meaning of {4}.|展示{4}的数值、计算过程与含义。'],
 r_l:['Craft and persistence|工艺与毅力','Think about a setback while making {5}.|回想制作{5}时遇到的一次挫折。','How did you learn to {7}?|你是如何学会{7}的？','Describe your second attempt at {5}. What improved?|描述第二次制作{5}的过程。哪里改进了？']
};
const pair=(s,l)=>s.split('|')[l];
export function hints(project,section,l){
 const p=projects[project]||projects.y7_extra,s=stages[section]||stages.s1;
 return [pair(p[0],l),pair(s[0],l),...s.slice(1).map(str=>pair(str,l).replace(/\{(\d)\}/g,(_,i)=>pair(p[i],l)))];
}
const topics=[
 ['save|autosave|saved|保存|自动保存','How do I save?|怎么保存？','Your work saves automatically. Check the message at the top. If it says saved on this device, keep using this browser until cloud saving is confirmed.|系统自动保存。查看顶部提示。如果仅保存到本机，请继续使用此浏览器，直到确认云端保存。'],
 ['recover|recovery|lost|missing|another device|恢复|找回|换设备|丢了','Recover my work|如何恢复作品？','Choose Recover saved work on the welcome screen. Use your private recovery code and PIN, or open your HTML backup. Do not clear browser data.|在首页点“恢复作品”。使用恢复码和密码，或打开 HTML 备份。不要清除浏览器数据。'],
 ['pin|password|forgot|密码|忘记','Forgot my PIN|忘记密码怎么办？','Never type a PIN here. Keep your backup and ask your teacher privately. A lost PIN may prevent recovery of encrypted work.|不要在这里输入密码。保留备份，私下找老师。忘记密码可能导致无法恢复加密作品。'],
 ['submit|submission|send|receipt|hand in|提交|上交|回执','How do I submit?|怎样提交？','Select Submit work → Submit to Teacher. Wait for a receipt and keep the HTML download. Without a receipt, retry online or use OneDrive backup.|点“提交作品”→“提交给老师”。等待回执并保留下载的 HTML 文件。没有回执时请联网重试或使用 OneDrive 备份。'],
 ['backup|onedrive|download|export|备份|下载|导出','What is a backup?|什么是备份？','Keep your downloaded HTML file private. For OneDrive backup, open the school upload page, select the file and wait for confirmation.|请妥善保管下载的 HTML 文件。使用 OneDrive 备份时，请在学校上传页面选择文件并等待确认。'],
 ['photo|picture|image|camera|upload|照片|图片|拍照|上传','Add a photo|如何添加照片？','Use Add / replace photo in the relevant section. More photos adds another view. Show the work clearly without faces or names and caption what changed.|在相应部分点“添加或更换照片”。用“更多照片”增加角度。避开人脸和姓名，并说明改动。'],
 ['offline|internet|wifi|network|断网|离线|网络','Working offline|如何离线使用？','Keep this browser open, check for a local save and download a backup. Reconnect before submitting. Look for a cloud save message.|保留当前浏览器，确认本地保存并下载备份。联网后再提交，查看云端保存提示。'],
 ['new project|start|begin|open project|开始|新项目|打开项目','Start a project|如何开始项目？','Select Start a new project. Choose your class and unit, enter your usual name and private PIN, then Open project.|选择“开始新项目”，选班级和单元，输入常用姓名及个人密码，再点“打开项目”。'],
 ['continue|resume|login|log in|继续|登录','Continue my work|如何继续？','Choose Continue my work with the same class, name, project and PIN. On another device, use Recover saved work.|选择“继续学习”，使用相同的班级、姓名、项目和密码。换设备时选“恢复作品”。'],
 ['lock|exit|logout|退出|锁定','Leaving a shared device|如何安全退出？','Wait for saving to finish, keep a backup and use Lock & exit before someone else uses the device.|等待保存完成，保留备份。在他人使用设备前点“锁定并退出”。'],
 ['journey|next step|navigate|学习旅程|下一步','Find my next step|下一步在哪里？','Open My learning journey and choose a stage. Use Next to move on. Check incomplete reflections before submitting.|打开“我的学习旅程”选择阶段，用“下一步”继续。提交前检查未完成的反思。'],
 ['evidence|document|proof|证据|记录','What counts as evidence?|什么是证据？','Use a labelled sketch, test reading or photo of your own work. Add what it shows and the decision it helped you make.|使用自己的标注草图、测试读数或照片。注明它说明了什么，以及它帮助你做出的决定。'],
 ['empathy|empathise|empathize|user need|同理心|用户需求','What is empathy?|什么是同理心？','Understand the task from the user’s point of view. Ask when it was difficult and what they tried. Record their words with permission, without their name.|从使用者角度理解任务。询问遇到困难的时刻及尝试过的方法。征得同意后匿名记录原话。'],
 ['specification|criteria|success|target|指标|标准|目标','Make a measurable target|如何制定可测目标？','Choose a feature, a value with units and a test. How could another person check whether your design passes?|选一项特征、一个带单位的数值和一种测试方法。别人如何判断你的设计是否达标？'],
 ['sketch|ideation|ideas|草图|创意','Compare ideas|如何比较创意？','Draw two genuinely different approaches. Label the materials and one advantage of each. Which best meets the user’s most important need?|画两种不同的方案，标注材料和各自的优点。哪种最符合用户最重要的需求？'],
 ['prototype|model|原型|模型','What is a prototype?|什么是原型？','A prototype tests an idea before you finish it. Choose one uncertain feature. What is the simplest model that could test it?|原型用于在完成作品前测试想法。选一项不确定的功能。最简单的测试模型是什么？'],
 ['reflection|reflect|evaluate|反思|评价','How do I reflect?|如何反思？','Choose one specific moment. What did you expect, what actually happened, and what would you change because of that evidence?|选一个具体时刻。你预期什么？实际发生了什么？根据证据你会改进哪里？'],
 ['test|iteration|fair test|variable|测试|迭代|变量','Plan a fair test|怎样公平测试？','Change one variable. Keep other conditions the same, repeat each trial and compare results. Record unexpected results too.|一次只改变一个变量。保持其他条件相同，重复测试并比较结果。也要记录意外结果。'],
 ['teamwork|team|group|合作|团队','Show my contribution|如何展示我的贡献？','Identify a task you completed and a peer suggestion you considered. What changed as a result? Leave out names.|指出你完成的任务和考虑过的同伴建议。结果有什么变化？不要写姓名。'],
 ['polarity|positive|negative|极性|正负极','What is polarity?|什么是极性？','Polarity tells you which connection is positive and which is negative. An LED conducts mainly in one direction. Compare its markings with the class diagram with power off.|极性表示正负连接方向。LED 主要单向导电。断电后对照课堂电路图核对标记。'],
 ['led|light off|灯不亮|发光二极管','Why is my LED off?|为什么灯不亮？','Disconnect power. Compare polarity, resistor and pin labels with the teacher’s diagram. Check that the same pin is an OUTPUT in the sketch. Ask before reconnecting.|先断电。对照老师的图检查极性、电阻和引脚。程序中同一引脚是否设为 OUTPUT？重新通电前请老师检查。'],
 ['resistor|resistance|电阻','Why use a resistor?|为什么用电阻？','A resistor limits current. An LED needs appropriate current protection. Use only the class-approved component and have the circuit checked.|电阻限制电流，LED 需要合适的限流保护。只用课堂指定的元件，并请老师检查。'],
 ['circuit|conduct|电路|导电','What is a closed circuit?|什么是闭合电路？','A closed circuit provides a complete path for current. Trace the path on your drawing from the supply through the components and back.|闭合电路为电流提供完整路径。在图上从电源沿元件追踪回到电源的路径。'],
 ['compile|compilation|syntax|semicolon|undeclared|编译|语法|分号','Debug Arduino|如何调试 Arduino？','Read the first error. Check spelling, brackets and semicolons around that line. Change one thing, compile again and record the difference.|先读第一条报错。检查该行前后的拼写、括号和分号。每次只改一处，重新编译并记录变化。'],
 ['loop|setup|循环|初始化','Setup or loop?|setup 和 loop 有什么区别？','setup runs once after reset. loop repeats. Which action needs to happen only once and which must keep checking an input?|复位后 setup 运行一次，loop 不断重复。什么动作只需一次？什么输入需要持续检查？'],
 ['sensor|threshold|传感器|阈值','Choose a threshold|如何选择阈值？','Record several sensor readings in each condition. Look for a gap between the two groups. If they overlap, what might be affecting them?|每种条件下记录多个传感器读数。寻找两组间的空隙。如果重叠，可能受什么影响？'],
 ['servo|motor|舵机|电机','Why is movement uneven?|动作为什么不稳定？','Disconnect power and ask your teacher to check for an obstruction. Compare the intended position with the commanded angle. Never force the mechanism.|断电，请老师检查是否有阻碍。比较预期位置和指令角度。不要强行转动机构。'],
 ['binary|二进制','How does binary work?|什么是二进制？','Each position represents a power of two. From right to left the values start at 1, 2, 4 and 8. Which positions are on in your example?|每一位代表 2 的幂。从右向左依次为 1、2、4、8。你的例子中哪些位是 1？'],
 ['area|面积','Calculate area|怎样计算面积？','For a rectangle multiply length by width using the same units. Label the result in square units. Which two measurements do you need?|长方形面积等于长乘宽。先统一单位，结果用平方单位。需要测量哪两个量？'],
 ['perimeter|周长','Calculate perimeter|怎样计算周长？','Add the lengths around the outside edge. Trace each side once. Is your answer a length or an area?|把外围各边长度相加，每边只计一次。结果是长度还是面积？'],
 ['volume|体积','Calculate volume|怎样计算体积？','For a rectangular box, multiply length, width and height in matching units. Use inside dimensions for capacity and label cubic units.|长方体的体积是长乘宽乘高。统一单位，容量用内部尺寸，以立方单位表示。'],
 ['average|mean|平均','Find the mean|怎样计算平均值？','Add comparable readings, then divide by the number of readings. Check any unusual values before drawing a conclusion.|把可比较的读数相加，再除以读数个数。下结论前检查异常值。'],
 ['percentage|percent|百分比','Find a success rate|如何求成功率？','Divide successful trials by all trials and multiply by 100%. Decide what counts as success before counting.|成功次数除以总次数再乘以 100%。先定义什么算成功。'],
 ['scale|ratio|比例','Use a scale|如何使用比例尺？','At 1 to 10, one unit on the model represents ten of the same units in reality. Label model and real dimensions separately.|比例为 1 比 10 时，模型上一个单位代表实际十个相同单位。分别标注模型和实际尺寸。'],
 ['symmetry|fold|shibori|扎染|折叠|对称','Predict a folded pattern|怎样预测折叠图案？','Use scrap paper to mark a fold line. Draw a dot, then reflect it across the line. Where would a second fold repeat it?|在废纸上标出折线。画一个点，再画出它的对称点。第二次折叠会在哪里重复？'],
 ['oxidation|indigo|dye|氧化|靛蓝|染色','Why does indigo change colour?|靛蓝为什么变色？','Exposure to oxygen changes reduced indigo into its blue form. Record the colour over time. Leave dye handling to supervised class activities.|接触氧气时，还原态靛蓝变为蓝色。记录颜色随时间的变化。只在老师监督下操作染液。'],
 ['sound|pitch|vibration|声音|音高|振动','What changes pitch?|什么影响音高？','Faster vibrations produce higher pitch. Larger amplitude generally sounds louder. Which property did you change in your comparison?|振动越快音高越高。振幅越大通常听起来越响。你的比较改变了哪个属性？'],
 ['stitch|knit|sew|缝|针织','Improve stitching|如何改进针脚？','Compare spacing and tension on a sample. If the fabric puckers, what do you notice about thread tension? Ask your teacher before using equipment.|用样片比较针距与松紧。布料起皱时线的松紧有什么特点？使用设备前请老师指导。'],
 ['pressure|压力','What is pressure?|什么是压力？','Pressure is force divided by contact area. Predict how the pressure changes if the same force acts on a smaller area.|压强等于压力除以受力面积。如果相同的力作用在更小的面积上，压强会如何变化？']
];
const has=(s,k)=>/[一-龥]/.test(k)?s.includes(k):(' '+s+' ').includes(' '+k+' ');
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function typo(a,b){
 if(b.length<5||Math.abs(a.length-b.length)>1||!/^[a-z]+$/.test(b))return false;
 if(a.length>b.length)[a,b]=[b,a];
 let i=0;while(i<a.length&&a[i]===b[i])i++;
 return a.length===b.length?a.slice(i+1)===b.slice(i+1)||a.slice(i)===b[i+1]+b[i]+b.slice(i+2):a.slice(i)===b.slice(i+1);
}
// Small, reviewed examples. No student text is executed or inserted into a snippet.
const buttonSample=[
 'const int buttonPin = 2;  // Example only: use your confirmed port',
 'void setup() {',
 '  pinMode(buttonPin, INPUT_PULLUP);',
 '  Serial.begin(9600);',
 '}',
 'void loop() {',
 '  Serial.println(digitalRead(buttonPin) == LOW);',
 '  delay(100);',
 '}'
].join('\n');
const buttonSampleZh=buttonSample.replace('Example only: use your confirmed port','仅为示例：请换成已确认的引脚');
const thresholdSample=[
 'bool triggered(int reading, int threshold) {',
 '  return reading >= threshold;',
 '}'
].join('\n');
function electronicsHelp(s,project,l){
 const say=(en,zh)=>({text:l?zh:en});
 const code=(en,zh,snippet)=>({...say(en,zh),code:snippet});
 const wiring=/\b(wir(e|es|ed|ing)|connect\w*|pin(s|out)?|hook up|plug|breadboard|gnd)\b|接线|连线|引脚|针脚|面包板|接到|怎么接/.test(s);
 const rgb=/\brgb\b|三色灯|全彩灯/.test(s);
 const button=/\b(pushbutton|button|buttons)\b|按键|按钮/.test(s);
 const buzzer=/\bbuzzer\b|蜂鸣器/.test(s);
 const led=/\bled\b|发光二极管|灯/.test(s);
 const board=/\barduino\b|\buno\b|\bkeyestudio\b|单片机|扩展板/.test(s);
 const sample=/\b(code|sketch|snippet|example|serial monitor|input pullup|digitalread)\b|代码|程序|例程|串口/.test(s);
 const compile=/\b(compil\w*|syntax|semicolon|undeclared)\b|编译|语法|分号/.test(s);
 if(wiring&&(rgb||button||buzzer||led||board)){
   const intro=say('Disconnect power before moving wires. Are you using a Keyestudio shield with plug-in modules, or a bare Uno and breadboard?','移动导线前先断开电源。你用的是带插接模块的 Keyestudio 扩展板，还是裸 Uno 和面包板？');
   const checks=[];
   if(rgb)checks.push(l?'RGB 灯：先确认是带标签的模块，还是四脚 LED（共阳或共阴）。查该型号的引脚图，不要猜脚位。裸 LED 的三个颜色通道各需一个合适的限流电阻；调光要用支持 PWM 的引脚。':'RGB: identify a labeled module versus a bare four-leg LED, and check whether it is common-anode or common-cathode. Use the part’s pinout. A bare RGB LED needs one suitable series resistor per colour; use PWM-capable pins if you want dimming.');
   if(button)checks.push(l?'按钮：用数字输入。若课堂图使用 INPUT_PULLUP 和普通开关，开关另一端接 GND；按下读 LOW。三线按钮模块按标签及课堂图连接。':'Button: use a digital input. If your class diagram uses a plain switch with INPUT_PULLUP, the other terminal goes to GND and pressed reads LOW. Follow the labels and class diagram for a three-wire module.');
   if(buzzer)checks.push(l?'蜂鸣器：先确认是有源或无源、模块或裸件，再按课堂图连接；不要假设裸蜂鸣器可由 Uno 引脚直接驱动。':'Buzzer: check whether it is active or passive and whether it is a module. Follow the class diagram; don’t assume a bare buzzer can be driven straight from an Uno pin.');
   if(led&&!rgb)checks.push(l?'LED：对照图核对极性和限流电阻。':'LED: confirm orientation and the series resistor against your diagram.');
   checks.push(l?'用扩展板时，按模块上的 S/V/G 或其他标签和课程图接线；用面包板时，先选彼此独立的输入和输出，并核对 GND。告诉我你看到的端口标签。':'For a shield, match the module and port labels to your class diagram. For a breadboard, plan separate input/output pins and check GND. Tell me the port labels you see so we can pick actual connections.');
   return {...intro,text:[intro.text,...checks].join('\n\n')};
 }
 if(sample&&!compile&&(button||/input pullup|digitalread|按下|读取输入/.test(s))){
   return code('Try the button alone. This example assumes a plain switch to GND with INPUT_PULLUP, not an arbitrary plug-in module. Replace 2 with the confirmed input pin. In Serial Monitor at 9600 baud, predict which number appears when you press it.',
     '先单独测试按钮。这个例子用的是接到 GND 的普通开关和 INPUT_PULLUP，不适用于所有插接模块。把 2 换成已确认的输入引脚。打开波特率为 9600 的串口监视器，预测按下时显示的数字。',l?buttonSampleZh:buttonSample);
 }
 if(sample&&!compile&&/\b(sensor|threshold|trigger)\b|传感器|阈值|触发/.test(s)
   &&(board||['y8_otto','y8_p2','y8_p4','y8_extra'].includes(project))){
   return code('Test the comparison without wiring first. Pick a threshold from your recorded readings. What does this return just below, equal to, and just above your threshold?',
     '先不接线，测试比较逻辑。根据记录选择阈值。读数略低于、等于、略高于阈值时，返回值分别是什么？',thresholdSample);
 }
 if(sample&&!compile&&(rgb||buzzer||board)){
   return say('Which single behaviour do you want to test first: reading the button, controlling one colour, or making the buzzer respond? Tell me your board or module labels, rather than copying a sketch with guessed pins.',
     '你想先测试哪一个动作：读按钮、控制一种颜色，还是让蜂鸣器响应？请告诉我你的板子或模块的标签，不要直接复制引脚未知的程序。');
 }
 if(!compile&&/\b(debug|error|errors|coding)\b|报错|编程/.test(s)){
   return say('Is the IDE showing a compile error, or does the code upload but the build behaves differently? Give the first error line without file paths, or say what you expected and what happened.',
     '是编译时报错，还是能上传但装置运行与预期不同？请给出第一条报错（去掉文件路径），或者说说你的预期和实际现象。');
 }
 return null;
}
function groundedProjectHelp(s,project,stage,l){
 if(!Object.hasOwn(projects,project))return null;
 const [name,section,tip,prompt,check]=hints(project,stage,l);
 const p=projects[project];
 const labels=x=>pair(p[x],l);
 if(/\b(fair test|testing|test|measure|iteration|improve|variable)\b|公平|测试|测量|迭代|改进|变量/.test(s)){
   return l?name+'：'+labels(8)+'。记录'+labels(4)+'，再根据结果决定要改什么。':'For '+name.toLowerCase()+', '+labels(8)+'. Record '+labels(4)+' before you decide what to change.';
 }
 if(/\b(evidence|proof|document|evaluate|reflection)\b|证据|记录|评价|反思/.test(s)){
   return l?name+' · '+section+'：'+check+' 把观察记录下来，并说明它影响了哪项决定。':name+' · '+section+': '+check+' Keep that observation and say what decision it informed.';
 }
 if(/\b(criteria|specifications?|measurable target|success target)\b|指标|可测目标/.test(s)){
   return l?name+'：用'+labels(4)+'写一个带数字的达标条件。'+prompt:name+': use '+labels(4)+' to set a pass condition with a number. '+prompt;
 }
 if(/\b(hint|stuck|next|help|project|prototype|ideas|sketch)\b|提示|项目|卡住|下一步|帮助|原型|草图/.test(s)){
   return name+' · '+section+(l?'：':': ')+tip+' '+prompt;
 }
 return null;
}
export function answer(raw,project,stage,mode,l){
 const s=normalize(raw),compact=s.replaceAll(' ','');
 const say=(en,zh)=>({text:l?zh:en});
 const blocked=(en,zh)=>({...say(en,zh),blocked:true});
 if(/suicid|killmyself|selfharm|hurtmyself|wanttodie|自杀|自残|不想活|虐待|有人打我/.test(compact))
   return blocked('Please tell a trusted adult now and stay with someone safe. If there is immediate danger, get emergency help. This chat cannot alert anyone.','请马上告诉可信任的大人，和安全的人待在一起。如有紧急危险请立即求助。聊天不会自动通知老师。');
 if(/weapon|bomb|explosive|gunpowder|electricshock|mainsvoltage|burning|smoke|smoking|injury|injured|bleeding|overheat|fire|武器|炸弹|爆炸|冒烟|受伤|流血|着火|触电|过热/.test(compact))
   return blocked('Stop work, move away and tell your teacher immediately. Do not touch unsafe equipment. For immediate danger get emergency help.','立即停止操作，远离危险并马上告诉老师。不要触碰不安全的设备。如有紧急危险请立即求助。');
 if(/@|https?:|\d{4}|(?:\d[ -]*){7}/i.test(raw))return blocked('Leave out names, PINs, contact details and links. Ask again without private information.','请勿输入姓名、密码、联系方式或链接。请去掉私人信息后再问。');
 if(/bullied|bully|racis|harass|idiot|stupid|fuck|shit|porn|nude|sex|(?<!s)kill|hateyou|霸凌|欺负|傻逼|笨蛋|色情|辱骂|骚扰|歧视|去死/.test(compact))
   return blocked('Keep questions respectful. If someone is being hurt or bullied, tell a trusted adult now. You can also flag a concern below.','请尊重他人。如果有人被伤害或欺负，请马上告诉可信任的大人，也可点击下方按钮报告。');
 if(/writemy|doitforme|givemetheanswer|domy|writeforme|cheat|copytheanswer|代写|帮我写|给我答案|替我做|作弊/.test(compact))
   return blocked('Your answers should be your own. Pick a hint and describe one thing you actually tried.','请独立完成。选一个提示，说说你实际尝试的一件事。');
 if(/safety|tool|solder|scissor|chemical|knife|hotglue|安全|工具|焊接|剪刀|化学品|热熔胶/.test(compact))return blocked('Pause and ask your teacher for a demonstration. Follow posted safety rules and use the required protection.','请暂停并请老师示范。遵守工坊安全规定，佩戴要求的防护用品。');
 const full=mode==='full',available=topics.slice(0,full?topics.length:11);
 if(full){
   const electronics=electronicsHelp(s,project,l);
   if(electronics)return electronics;
   const logbook=/\b(next step|save|autosave|recovery|recover|lost work|missing work|submit|submission|upload a photo|add a photo|download|backup|resume|lock|log in)\b|保存|恢复|提交|添加照片|下载|备份|登录|锁定/.test(s);
   if(!logbook){
     const grounded=groundedProjectHelp(s,project,stage,l);
     if(grounded)return {text:grounded};
   }
 }
 let best=0,found;
 for(const [keys,en,reply] of available){
   if(normalize(pair(en,l))===s)return {text:pair(reply,l)};
   const score=keys.split('|').reduce((n,k)=>n+(has(s,k)?10+k.length:s.split(' ').some(w=>typo(w,k))?3:0),0);
   if(score>best){best=score;found=reply;}
 }
 if(found)return {text:pair(found,l)};
 if(full&&(project||/help|hint|stuck|project|section|提示|项目|卡住|帮助/.test(s)))return {text:hints(project,stage,l)[2]};
 return full?say('Try a STEAM topic such as LED polarity, area or reflection, or choose a hint.','可以问 LED 极性、面积或反思，也可以选择提示。'):say('Logbook help only. Ask about saving, photos or submitting.','目前只提供日志使用帮助。可以问保存、照片或提交。');
}
export function questions(l,mode,stage){
 const ids=mode==='full'?[...({s1:[12,13],s2:[17,28],s3:[13,17],s4:[14,15],s6:[11,18],s7:[23,20],s8:[17,25],s9:[16,11],r_m:[28,31],r_t:[23,24]}[stage]||[11,16]),3,5,1]:[0,1,3,5,6];
 return ids.map(i=>pair(topics[i][1],l));
}

// Stable numeric topic IDs. Only these fixed prompts reach the teacher's Mac.
export const curriculum=topics.map(([,title,tip],id)=>({id,title:pair(title,0),tip:pair(tip,0),zh:pair(title,1),tipZh:pair(tip,1)})).slice(11);

// Private keys stay in memory. Bind both directions to the lesson and request.
const pack=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes)));
const unpack=value=>Uint8Array.from(atob(value),c=>c.charCodeAt(0));
const curve={name:'ECDH',namedCurve:'P-256'};
export async function museumKeys(){
 const pair=await crypto.subtle.generateKey(curve,false,['deriveKey']);
 return {secret:pair.privateKey,key:pack(await crypto.subtle.exportKey('raw',pair.publicKey))};
}
export async function channel(secret,peer,lesson,id){
 const pub=await crypto.subtle.importKey('raw',unpack(peer),curve,false,[]);
 const key=await crypto.subtle.deriveKey({name:'ECDH',public:pub},secret,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 const enc=new TextEncoder();
 const params=(iv,side)=>({name:'AES-GCM',iv,additionalData:enc.encode(JSON.stringify([lesson,id,side]))});
 return {
  async seal(text,side){
   const iv=crypto.getRandomValues(new Uint8Array(12));
   const data=await crypto.subtle.encrypt(params(iv,side),key,enc.encode(text));
   return pack([...iv,...new Uint8Array(data)]);
  },
  async open(msg,side){
   const data=unpack(msg);
   return new TextDecoder().decode(await crypto.subtle.decrypt(params(data.slice(0,12),side),key,data.slice(12)));
  }
 };
}

export const previews={
 y7_p1:['Fold and dye cloth, then compare how different folds change the pattern.','折叠并染色布料，比较不同折法产生的图案。'],
 y7_p2:['Sew a felt creature and test a circuit that makes it light up.','缝制毛毡小怪兽，测试让它发光的电路。'],
 y7_p3:['Combine poetry and sound in a speaker design. Test how clearly listeners can hear it.','结合诗歌和声音设计音箱，测试听众能否听清。'],
 y7_p4:['Design a shelter for a stray cat. Test how the roof keeps the inside dry.','为流浪猫设计小屋，测试屋顶能否保持屋内干燥。'],
 y8_p1:['Make a knitted mat that senses pressure. Compare readings under different loads.','制作针织压力垫，比较不同重量下的读数。'],
 y8_p2:['Design a flower that responds to movement. Test how close a visitor needs to be.','设计能感应动作的花，测试触发距离。'],
 y8_otto:['Project OTTO introduces Arduino inputs, outputs and code. Test how a control changes a response.','OTTO 项目介绍 Arduino 输入、输出和编程，测试控制器如何改变设备的反应。'],
 y8_p3:['Build an interactive fabric book. Test a fabric switch as the reader turns a page.','制作互动电子织物书，测试翻页时的织物开关。'],
 y8_p4:['Design a model home that responds to sensors. Test when a feature should switch on.','设计感应式智能家居模型，测试功能何时开启。'],
 ...Object.fromEntries(['y7_extra','y8_extra'].map(id=>[id,['Use Extra Project for a teacher-set challenge. For the Museum, invent a funny Arduino solution to a tiny everyday problem.','拓展项目用于老师安排的挑战。博物馆任务是用 Arduino 发明一种有趣的装置，解决生活中的小问题。']]))
};
