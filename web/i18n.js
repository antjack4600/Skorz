/* Skorz UI translations. Applies to elements with data-i18n* attributes. */
(function () {
  'use strict';
  const T = {
    en: {
      "skip":"Skip to main content","nav.home":"Home","nav.assignment":"Assignment","nav.capture":"Capture","nav.review":"Review","nav.gradebook":"Gradebook",
      "hero.title.a":"Scan. Grade. ","hero.title.b":"Done.",
      "hero.desc":"Skorz lets teachers create assignments, capture student work from photos or video, review every score before it is saved, and sync confirmed results to PASMS. It works alongside Pedalion and stays usable on its own.",
      "hero.start":"Start grading","hero.capture":"Capture work",
      "workflow":"Workflow","step1.title":"Create","step1.desc":"Build or import an assignment and answer key.","step2.title":"Capture","step2.desc":"Upload a photo, video, or bubble sheet.","step3.title":"Confirm","step3.desc":"Review every question, then save or sync.",
      "card.pasms.tag":"PASMS","card.pasms.title":"Sync confirmed grades","card.pasms.desc":"Connect a PASMS account from the Review page to send confirmed results into the school workflow.","card.pasms.link":"Open review & sync",
      "card.pedalion.tag":"Pedalion","card.pedalion.title":"Import worksheet context","card.pedalion.desc":"Load Pedalion worksheet details to prefill assignment metadata and keep grading aligned.","card.pedalion.link":"Import worksheet",
      "card.local.tag":"Local-first","card.local.title":"Works without tracking","card.local.desc":"Assignments and captured work stay on the device. Network use happens only when you choose sync or AI grading.","card.local.link":"Privacy details",
      "footer.privacy":"Privacy & local data","footer.terms":"Terms",
      "asst.badge":"Step 1 of 3","asst.title":"Create assignment","asst.lead":"Set up the answer key. Skorz grades against this when you review a capture.",
      "field.student":"Student name","field.assignment":"Assignment name","field.subject":"Subject","field.date":"Date","field.gradeLevel":"Grade level / class","field.gradeSystem":"Grading system","field.totalPoints":"Total points possible","field.notes":"Notes (optional)",
      "ph.student":"e.g. Jane Smith","ph.assignment":"e.g. Math Homework 5","ph.subject":"e.g. Mathematics","ph.gradeLevel":"e.g. Grade 4 or Apple","ph.notes":"Any notes for this assignment",
      "ans.title":"Answer key","ans.desc":"Enter the correct answer for each question. Use the same labels you'll mark on the capture (Q1, Q2, 1, 2…).","ans.add":"Add question","ans.remove":"Remove",
      "import.title":"Import from Pedalion (optional)","import.desc":"Load a Pedalion worksheet JSON to prefill assignment details. Skorz still works without Pedalion.","import.worksheet":"Worksheet JSON file","import.load":"Load worksheet","import.paste":"Or paste worksheet JSON",
      "save.draft":"Save draft","save.next":"Save & go to capture",
      "cap.badge":"Step 2 of 3","cap.title":"Capture student work","cap.lead":"Take a photo or video of the student's work, or upload a file. You can retake before saving.",
      "cap.assignment":"Assignment","cap.upload":"Upload photo or video","cap.useCamera":"Use camera","cap.retake":"Retake","cap.switch":"Switch camera","cap.startRec":"Start recording","cap.stopRec":"Stop recording","cap.save":"Save & go to review",
      "rev.badge":"Step 3 of 3","rev.title":"Review & confirm","rev.lead":"Check the detected answers, adjust scores if needed, then confirm the grade.",
      "rev.loading":"Loading review…","rev.student":"Student","rev.assignment":"Assignment","rev.subject":"Subject","rev.gradeLevel":"Grade level","rev.date":"Date","rev.noCapture":"No capture loaded.",
      "rev.confirmedScore":"Confirmed score","rev.teacherName":"Teacher name","rev.teacherComment":"Teacher comment","rev.aiGrade":"AI grade","rev.aiWriting":"AI writing","rev.aiOpenMath":"AI open math",
      "rev.exportEmail":"Export email (stub)","rev.exportSms":"Export SMS (stub)","rev.confirmSave":"Confirm & save","rev.copyMessage":"Copy student message","rev.downloadMessage":"Download message","rev.emailDraft":"Email draft",
      "priv.title":"Privacy & local data","priv.lead":"Skorz is designed to keep student work local unless you choose to share it.",
      "priv.h1":"Local by default","priv.p1":"Assignments, captures, and drafts are stored on this device. Skorz does not require an account to grade work.",
      "priv.h2":"When data leaves your device","priv.p2":"Data is sent only when you choose an action that needs it, such as connecting PASMS sync or using an AI grading option.",
      "priv.h3":"Your control","priv.p3":"You can review every score before saving. You decide what to keep, export, or sync.",
      "terms.title":"Terms","terms.lead":"Simple terms for using Skorz.",
      "terms.h1":"Teacher responsibility","terms.p1":"Skorz provides grading assistance. Teachers should review results before confirming and saving grades.",
      "terms.h2":"Local storage","terms.p2":"You are responsible for managing files and data stored on your device.",
      "terms.h3":"Availability","terms.p3":"Skorz is provided as-is, with features that may change over time.",
      "mode.light":"Light","mode.dark":"Dark","logout":"Log out","loggedOut":"Logged out on this device.","btn.cancel":"Cancel","btn.back":"Back",
      "lang.label":"Language","theme.label":"Color theme",
      "msg.selectAssignment":"Please select an assignment.","msg.captureFirst":"Please capture or upload a file first.","msg.saved":"Saved. Opening review…","msg.noAssignment":"No assignment or media found. Please start from capture.","msg.loadFail":"Could not load review data.","msg.confirmed":"Grade confirmed and saved.","msg.needCamera":"Camera access is not available in this browser.","msg.cameraDenied":"Camera access was denied or unavailable.","gb.title":"Gradebook","gb.lead":"Confirmed grades saved on this device. Each entry includes a student feedback message with incorrect items, ready for PASMS sync.","gb.exportCsv":"Export gradebook CSV","gb.copyAll":"Copy all messages"
    },
    my: {
      "skip":"အဓိကအကြောင်းအရာသို့ ကျော်သွားရန်","nav.home":"ပင်မ","nav.assignment":"အလုပ်ပေးစာ","nav.capture":"ရိုက်ယူရန်","nav.review":"စစ်ဆေးရန်","nav.gradebook":"အမှတ်စာရင်း",
      "hero.title.a":"စကင်ဖတ်။ အမှတ်ပေး။ ","hero.title.b":"ပြီးပါပြီ။",
      "hero.desc":"Skorz သည် ဆရာများအား အလုပ်ပေးစာများ ဖန်တီးရန်၊ ဓာတ်ပုံ သို့မဟုတ် ဗီဒီယိုမှ ကျောင်းသားလက်ရာများ ရိုက်ယူရန်၊ သိမ်းမီ အမှတ်တိုင်းကို စစ်ဆေးရန်နှင့် အတည်ပြုထားသော ရလဒ်များကို PASMS သို့ ပို့ရန် ကူညီပေးပါသည်။ Pedalion နှင့်အတူ လုပ်ဆောင်နိုင်ပြီး သီးခြားလည်း အသုံးပြုနိုင်ပါသည်။",
      "hero.start":"အမှတ်ပေးခြင်း စတင်ရန်","hero.capture":"လက်ရာ ရိုက်ယူရန်",
      "workflow":"လုပ်ငန်းစဉ်","step1.title":"ဖန်တီးရန်","step1.desc":"အလုပ်ပေးစာနှင့် အဖြေမှန်ကို ပြင်ဆင်ပါ။","step2.title":"ရိုက်ယူရန်","step2.desc":"ဓာတ်ပုံ၊ ဗီဒီယို သို့မဟုတ် Bubble Sheet ကို တင်ပါ။","step3.title":"အတည်ပြုရန်","step3.desc":"မေးခွန်းတိုင်းကို စစ်ဆေးပြီး သိမ်းဆည်း သို့မဟုတ် Sync လုပ်ပါ။",
      "card.pasms.tag":"PASMS","card.pasms.title":"အတည်ပြုအမှတ်များ Sync လုပ်ရန်","card.pasms.desc":"အတည်ပြုထားသော ရလဒ်များကို ကျောင်းလုပ်ငန်းစဉ်ထဲသို့ ပို့ရန် စစ်ဆေးစာမျက်နှာမှ PASMS အကောင့်ကို ချိတ်ဆက်ပါ။","card.pasms.link":"စစ်ဆေးခြင်းနှင့် Sync ဖွင့်ရန်",
      "card.pedalion.tag":"Pedalion","card.pedalion.title":"အလုပ်စာရွက် အချက်အလက် တင်သွင်းရန်","card.pedalion.desc":"အလုပ်ပေးစာ အချက်အလက်များကို ကြိုတင်ဖြည့်ရန် Pedalion worksheet အသေးစိတ်ကို တင်သွင်းပါ။","card.pedalion.link":"Worksheet တင်သွင်းရန်",
      "card.local.tag":"စက်တွင်းသိမ်း","card.local.title":"ခြေရာခံမှုမရှိဘဲ အလုပ်လုပ်သည်","card.local.desc":"အလုပ်ပေးစာများနှင့် ရိုက်ယူထားသော လက်ရာများကို ဤစက်ထဲတွင်သာ သိမ်းထားပါသည်။ Sync သို့မဟုတ် AI အမှတ်ပေးခြင်းကို သင်ရွေးချယ်မှသာ ကွန်ရက်ကို အသုံးပြုပါသည်။","card.local.link":"ကိုယ်ရေးအချက်အလက်",
      "footer.privacy":"ကိုယ်ရေးအချက်အလက်နှင့် စက်တွင်းဒေတာ","footer.terms":"စည်းကမ်းချက်များ",
      "asst.badge":"အဆင့် ၁ / ၃","asst.title":"အလုပ်ပေးစာ ဖန်တီးရန်","asst.lead":"အဖြေမှန်ကို သတ်မှတ်ပါ။ ရိုက်ယူထားသော လက်ရာကို စစ်ဆေးသည့်အခါ Skorz သည် ဤအဖြေမှန်နှင့် နှိုင်းယှဉ် အမှတ်ပေးပါမည်။",
      "field.student":"ကျောင်းသားအမည်","field.assignment":"အလုပ်ပေးစာအမည်","field.subject":"ဘာသာရပ်","field.date":"ရက်စွဲ","field.gradeLevel":"အတန်း / အဆင့်","field.gradeSystem":"အမှတ်ပေးစနစ်","field.totalPoints":"ရနိုင်သော အမှတ်စုစုပေါင်း","field.notes":"မှတ်ချက် (ရွေးချယ်နိုင်)",
      "ph.student":"ဥပမာ - မောင်မောင်","ph.assignment":"ဥပမာ - သင်္ချာ အိမ်စာ ၅","ph.subject":"ဥပမာ - သင်္ချာ","ph.gradeLevel":"ဥပမာ - Grade 4 သို့မဟုတ် Apple","ph.notes":"ဤအလုပ်ပေးစာအတွက် မှတ်ချက်",
      "ans.title":"အဖြေမှန်","ans.desc":"မေးခွန်းတိုင်းအတွက် မှန်ကန်သော အဖြေကို ထည့်ပါ။ ရိုက်ယူမည့်စာရွက်ပေါ်ရှိ အမှတ်အသားများနှင့် တူညီသော အမည်များ (Q1, Q2, 1, 2…) ကို အသုံးပြုပါ။","ans.add":"မေးခွန်း ထည့်ရန်","ans.remove":"ဖယ်ရှားရန်",
      "import.title":"Pedalion မှ တင်သွင်းရန် (ရွေးချယ်နိုင်)","import.desc":"အလုပ်ပေးစာ အသေးစိတ်များကို ကြိုတင်ဖြည့်ရန် Pedalion worksheet JSON ကို တင်ပါ။ Pedalion မရှိဘဲလည်း Skorz ကို အသုံးပြုနိုင်ပါသည်။",
      "import.worksheet":"Worksheet JSON ဖိုင်","import.load":"Worksheet တင်ရန်","import.paste":"သို့မဟုတ် Worksheet JSON ကို ကူးထည့်ပါ",
      "save.draft":"မူကြမ်း သိမ်းရန်","save.next":"သိမ်းပြီး ရိုက်ယူရန် သွားမည်",
      "cap.badge":"အဆင့် ၂ / ၃","cap.title":"ကျောင်းသားလက်ရာ ရိုက်ယူရန်","cap.lead":"ကျောင်းသားလက်ရာကို ဓာတ်ပုံ သို့မဟုတ် ဗီဒီယို ရိုက်ယူပါ၊ သို့မဟုတ် ဖိုင်တင်ပါ။ သိမ်းမီ ပြန်ရိုက်နိုင်ပါသည်။",
      "cap.assignment":"အလုပ်ပေးစာ","cap.upload":"ဓာတ်ပုံ သို့မဟုတ် ဗီဒီယို တင်ရန်","cap.useCamera":"ကင်မရာ အသုံးပြုရန်","cap.retake":"ပြန်ရိုက်ရန်","cap.switch":"ကင်မရာ ပြောင်းရန်","cap.startRec":"ရိုက်ကူးခြင်း စတင်ရန်","cap.stopRec":"ရိုက်ကူးခြင်း ရပ်ရန်","cap.save":"သိမ်းပြီး စစ်ဆေးရန် သွားမည်",
      "rev.badge":"အဆင့် ၃ / ၃","rev.title":"စစ်ဆေးပြီး အတည်ပြုရန်","rev.lead":"တွေ့ရှိထားသော အဖြေများကို စစ်ဆေးပါ၊ လိုအပ်ပါက အမှတ်များ ပြင်ဆင်ပါ၊ ထို့နောက် အမှတ်ကို အတည်ပြုပါ။",
      "rev.loading":"စစ်ဆေးမှုကို ဖွင့်နေသည်…","rev.student":"ကျောင်းသား","rev.assignment":"အလုပ်ပေးစာ","rev.subject":"ဘာသာရပ်","rev.gradeLevel":"အတန်း","rev.date":"ရက်စွဲ","rev.noCapture":"ရိုက်ယူထားသော လက်ရာ မရှိပါ။",
      "rev.confirmedScore":"အတည်ပြုအမှတ်","rev.teacherName":"ဆရာအမည်","rev.teacherComment":"ဆရာ၏ မှတ်ချက်","rev.aiGrade":"AI အမှတ်ပေး","rev.aiWriting":"AI စာရေးစစ်","rev.aiOpenMath":"AI သင်္ချာစစ်",
      "rev.exportEmail":"အီးမေးလ် ထုတ်ရန် (မူကြမ်း)","rev.exportSms":"SMS ထုတ်ရန် (မူကြမ်း)","rev.confirmSave":"အတည်ပြုပြီး သိမ်းမည်","rev.copyMessage":"ကျောင်းသား မက်ဆေ့ချ် ကူးယူရန်","rev.downloadMessage":"မက်ဆေ့ချ် ဒေါင်းလုဒ်လုပ်ရန်","rev.emailDraft":"အီးမေးလ် မူကြမ်း",
      "priv.title":"ကိုယ်ရေးအချက်အလက်နှင့် စက်တွင်းဒေတာ","priv.lead":"Skorz သည် သင်ရွေးချယ်မှသာ ကျောင်းသားလက်ရာများကို မျှဝေမည်ဖြစ်ပြီး ပုံမှန်အားဖြင့် စက်တွင်း၌သာ သိမ်းဆည်းထားပါသည်။",
      "priv.h1":"မူလအတိုင်း စက်တွင်းသိမ်းဆည်းခြင်း","priv.p1":"အလုပ်ပေးစာများ၊ ရိုက်ယူထားသော လက်ရာများနှင့် မူကြမ်းများကို ဤစက်ထဲတွင် သိမ်းဆည်းထားပါသည်။ အမှတ်ပေးရန် အကောင့်ဖွင့်ရန် မလိုအပ်ပါ။",
      "priv.h2":"ဒေတာ စက်မှ ထွက်သွားသည့် အချိန်","priv.p2":"PASMS sync ချိတ်ဆက်ခြင်း သို့မဟုတ် AI အမှတ်ပေးခြင်းကဲ့သို့ သင်ရွေးချယ်သော လုပ်ဆောင်ချက်များအတွက်သာ ဒေတာကို ပို့ဆောင်ပါသည်။",
      "priv.h3":"သင့်ထိန်းချုပ်မှု","priv.p3":"သိမ်းဆည်းမီ အမှတ်တိုင်းကို သင်စစ်ဆေးနိုင်ပါသည်။ မည်သည့်အရာကို သိမ်းမည်၊ ထုတ်မည် သို့မဟုတ် sync လုပ်မည်ကို သင်ဆုံးဖြတ်ပါသည်။",
      "terms.title":"စည်းကမ်းချက်များ","terms.lead":"Skorz အသုံးပြုရန် ရိုးရှင်းသော စည်းကမ်းချက်များ။",
      "terms.h1":"ဆရာ၏ တာဝန်","terms.p1":"Skorz သည် အမှတ်ပေးရာတွင် ကူညီပေးသော ကိရိယာဖြစ်သည်။ အမှတ်များကို အတည်ပြုပြီး သိမ်းဆည်းမီ ဆရာများက ရလဒ်များကို စစ်ဆေးသင့်ပါသည်။",
      "terms.h2":"စက်တွင်းသိမ်းဆည်းမှု","terms.p2":"သင့်စက်ထဲတွင် သိမ်းဆည်းထားသော ဖိုင်များနှင့် ဒေတာများကို စီမံရန် သင်တာဝန်ရှိပါသည်။",
      "terms.h3":"ဝန်ဆောင်မှု ရရှိနိုင်မှု","terms.p3":"Skorz ကို လက်ရှိအခြေအနေအတိုင်း ပံ့ပိုးပေးထားပြီး အင်္ဂါရပ်များသည် အချိန်နှင့်အမျှ ပြောင်းလဲနိုင်ပါသည်။",
      "mode.light":"အလင်း","mode.dark":"အမှောင်","logout":"ထွက်ရန်","loggedOut":"ဤစက်တွင် ထွက်ပြီးပါပြီ။","btn.cancel":"ပယ်ဖျက်ရန်","btn.back":"နောက်သို့","lang.label":"ဘာသာစကား","theme.label":"အရောင် Theme",
      "msg.selectAssignment":"အလုပ်ပေးစာကို ရွေးချယ်ပါ။","msg.captureFirst":"ဦးစွာ ဖိုင်တစ်ခုကို ရိုက်ယူပါ သို့မဟုတ် တင်ပါ။","msg.saved":"သိမ်းဆည်းပြီးပါပြီ။ စစ်ဆေးစာမျက်နှာကို ဖွင့်နေသည်…","msg.noAssignment":"အလုပ်ပေးစာ သို့မဟုတ် မီဒီယာ မတွေ့ပါ။ ရိုက်ယူခြင်းမှ စတင်ပါ။","msg.loadFail":"စစ်ဆေးရန် ဒေတာကို ဖွင့်၍ မရပါ။","msg.confirmed":"အမှတ်ကို အတည်ပြုပြီး သိမ်းဆည်းပြီးပါပြီ။","msg.needCamera":"ဤဘရောက်ဇာတွင် ကင်မရာ အသုံးပြု၍ မရပါ။","msg.cameraDenied":"ကင်မရာ ခွင့်ပြုချက်ကို ငြင်းဆိုထားသည် သို့မဟုတ် အသုံးမပြုနိုင်ပါ။","gb.title":"အမှတ်စာရင်း","gb.lead":"ဤစက်တွင် သိမ်းဆည်းထားသော အတည်ပြုအမှတ်များ။ မှတ်တမ်းတိုင်းတွင် PASMS sync အတွက် အသင့်ဖြစ်သော မှားယွင်းသည့်အချက်များပါ မက်ဆေ့ချ် ပါဝင်သည်။","gb.exportCsv":"အမှတ်စာရင်း CSV ထုတ်ရန်","gb.copyAll":"မက်ဆေ့ချ်အားလုံး ကူးယူရန်"
    }
  };

  T.zh = {
    "skip":"跳转到主要内容","nav.home":"首页","nav.assignment":"作业","nav.capture":"拍摄","nav.review":"检查","nav.gradebook":"成绩册",
    "hero.title.a":"扫描。评分。","hero.title.b":"完成。",
    "hero.desc":"Skorz 帮助教师创建作业，通过照片或视频采集学生作业，在保存前检查每一项评分，并将已确认的成绩同步到 PASMS。它可与 Pedalion 协同使用，也可独立使用。",
    "hero.start":"开始评分","hero.capture":"拍摄作业",
    "workflow":"工作流程","step1.title":"创建","step1.desc":"创建或导入作业和答案。","step2.title":"拍摄","step2.desc":"上传照片、视频或答题卡。","step3.title":"确认","step3.desc":"检查每道题，然后保存或同步。",
    "card.pasms.tag":"PASMS","card.pasms.title":"同步已确认成绩","card.pasms.desc":"在“检查”页面连接 PASMS 账户，将已确认的成绩发送到学校工作流程。","card.pasms.link":"打开检查与同步",
    "card.pedalion.tag":"Pedalion","card.pedalion.title":"导入工作表信息","card.pedalion.desc":"加载 Pedalion 工作表详情，自动填写作业信息，保持评分一致。","card.pedalion.link":"导入工作表",
    "card.local.tag":"本地优先","card.local.title":"无需跟踪即可使用","card.local.desc":"作业和拍摄内容保存在本设备上。仅当您选择同步或 AI 评分时才会使用网络。","card.local.link":"隐私详情",
    "footer.privacy":"隐私与本地数据","footer.terms":"条款",
    "asst.badge":"第 1 步，共 3 步","asst.title":"创建作业","asst.lead":"设置答案。检查拍摄内容时，Skorz 将据此评分。",
    "field.student":"学生姓名","field.assignment":"作业名称","field.subject":"科目","field.date":"日期","field.gradeLevel":"年级 / 班级","field.gradeSystem":"评分制度","field.totalPoints":"总分","field.notes":"备注（可选）",
    "ph.student":"例如：张三","ph.assignment":"例如：数学作业 5","ph.subject":"例如：数学","ph.gradeLevel":"例如：四年级 或 Apple 班","ph.notes":"此作业的备注",
    "ans.title":"答案","ans.desc":"请输入每道题的正确答案。请使用与拍摄内容中相同的题号（Q1、Q2、1、2…）。","ans.add":"添加题目","ans.remove":"删除",
    "import.title":"从 Pedalion 导入（可选）","import.desc":"加载 Pedalion 工作表 JSON 以自动填写作业详情。没有 Pedalion，Skorz 也可正常使用。","import.worksheet":"工作表 JSON 文件","import.load":"加载工作表","import.paste":"或粘贴工作表 JSON",
    "save.draft":"保存草稿","save.next":"保存并前往拍摄",
    "cap.badge":"第 2 步，共 3 步","cap.title":"拍摄学生作业","cap.lead":"拍摄学生作业的照片或视频，或上传文件。保存前可重新拍摄。",
    "cap.assignment":"作业","cap.upload":"上传照片或视频","cap.useCamera":"使用相机","cap.retake":"重拍","cap.switch":"切换相机","cap.startRec":"开始录制","cap.stopRec":"停止录制","cap.save":"保存并前往检查",
    "rev.badge":"第 3 步，共 3 步","rev.title":"检查并确认","rev.lead":"检查识别出的答案，必要时调整分数，然后确认成绩。",
    "rev.loading":"正在加载检查内容…","rev.student":"学生","rev.assignment":"作业","rev.subject":"科目","rev.gradeLevel":"年级","rev.date":"日期","rev.noCapture":"未加载拍摄内容。",
    "rev.confirmedScore":"确认分数","rev.teacherName":"教师姓名","rev.teacherComment":"教师评语","rev.aiGrade":"AI 评分","rev.aiWriting":"AI 写作评分","rev.aiOpenMath":"AI 开放式数学评分",
    "rev.exportEmail":"导出邮件（占位）","rev.exportSms":"导出短信（占位）","rev.confirmSave":"确认并保存","rev.copyMessage":"复制学生消息","rev.downloadMessage":"下载消息","rev.emailDraft":"邮件草稿",
    "priv.title":"隐私与本地数据","priv.lead":"Skorz 旨在将学生作业保留在本地，除非您选择共享。",
    "priv.h1":"默认本地存储","priv.p1":"作业、拍摄内容和草稿都存储在此设备上。使用 Skorz 评分无需创建账户。",
    "priv.h2":"数据何时离开您的设备","priv.p2":"仅当您选择需要网络的操作时，数据才会发送，例如连接 PASMS 同步或使用 AI 评分选项。",
    "priv.h3":"由您掌控","priv.p3":"保存前，您可以检查每一项评分。您可以决定保留、导出或同步哪些内容。",
    "terms.title":"条款","terms.lead":"使用 Skorz 的简明条款。",
    "terms.h1":"教师责任","terms.p1":"Skorz 提供评分辅助。教师应在确认和保存成绩前检查结果。",
    "terms.h2":"本地存储","terms.p2":"您有责任管理存储在自己设备上的文件和数据。",
    "terms.h3":"可用性","terms.p3":"Skorz 按现状提供，功能可能会随时间变化。",
    "mode.light":"浅色","mode.dark":"深色","logout":"退出登录","loggedOut":"已在此设备上退出登录。","btn.cancel":"取消","btn.back":"返回","lang.label":"语言","theme.label":"颜色主题",
    "msg.selectAssignment":"请选择一项作业。","msg.captureFirst":"请先拍摄或上传文件。","msg.saved":"已保存。正在打开检查页面…","msg.noAssignment":"未找到作业或媒体。请从拍摄开始。","msg.loadFail":"无法加载检查数据。","msg.confirmed":"成绩已确认并保存。","msg.needCamera":"此浏览器无法使用相机。","msg.cameraDenied":"相机访问被拒绝或不可用。","gb.title":"成绩册","gb.lead":"已确认的成绩保存在此设备上。每条记录都包含带错题的学生反馈消息，可用于 PASMS 同步。","gb.exportCsv":"导出成绩册 CSV","gb.copyAll":"复制全部消息"
  };
  T.vi = {
    "skip":"Chuyển đến nội dung chính","nav.home":"Trang chủ","nav.assignment":"Bài tập","nav.capture":"Chụp","nav.review":"Xem lại","nav.gradebook":"Sổ điểm",
    "hero.title.a":"Quét. Chấm điểm. ","hero.title.b":"Xong.",
    "hero.desc":"Skorz giúp giáo viên tạo bài tập, chụp bài làm của học sinh bằng ảnh hoặc video, xem lại từng điểm trước khi lưu và đồng bộ kết quả đã xác nhận với PASMS. Ứng dụng hoạt động cùng Pedalion và vẫn có thể sử dụng độc lập.",
    "hero.start":"Bắt đầu chấm điểm","hero.capture":"Chụp bài làm",
    "workflow":"Quy trình","step1.title":"Tạo","step1.desc":"Tạo hoặc nhập bài tập và đáp án.","step2.title":"Chụp","step2.desc":"Tải lên ảnh, video hoặc phiếu trả lời trắc nghiệm.","step3.title":"Xác nhận","step3.desc":"Xem lại từng câu hỏi, sau đó lưu hoặc đồng bộ.",
    "card.pasms.tag":"PASMS","card.pasms.title":"Đồng bộ điểm đã xác nhận","card.pasms.desc":"Kết nối tài khoản PASMS từ trang Xem lại để gửi kết quả đã xác nhận vào quy trình của trường.","card.pasms.link":"Mở xem lại & đồng bộ",
    "card.pedalion.tag":"Pedalion","card.pedalion.title":"Nhập ngữ cảnh phiếu bài tập","card.pedalion.desc":"Tải chi tiết phiếu bài tập Pedalion để điền sẵn thông tin bài tập và giữ việc chấm điểm nhất quán.","card.pedalion.link":"Nhập phiếu bài tập",
    "card.local.tag":"Ưu tiên cục bộ","card.local.title":"Hoạt động không cần theo dõi","card.local.desc":"Bài tập và bài làm đã chụp được lưu trên thiết bị này. Chỉ sử dụng mạng khi bạn chọn đồng bộ hoặc chấm điểm bằng AI.","card.local.link":"Chi tiết quyền riêng tư",
    "footer.privacy":"Quyền riêng tư & dữ liệu cục bộ","footer.terms":"Điều khoản",
    "asst.badge":"Bước 1 / 3","asst.title":"Tạo bài tập","asst.lead":"Thiết lập đáp án. Skorz sẽ chấm điểm dựa trên đáp án này khi bạn xem lại bản chụp.",
    "field.student":"Tên học sinh","field.assignment":"Tên bài tập","field.subject":"Môn học","field.date":"Ngày","field.gradeLevel":"Khối / lớp","field.gradeSystem":"Hệ thống chấm điểm","field.totalPoints":"Tổng điểm tối đa","field.notes":"Ghi chú (tùy chọn)",
    "ph.student":"VD: Nguyễn Văn A","ph.assignment":"VD: Bài tập Toán 5","ph.subject":"VD: Toán học","ph.gradeLevel":"VD: Lớp 4 hoặc Apple","ph.notes":"Ghi chú cho bài tập này",
    "ans.title":"Đáp án","ans.desc":"Nhập đáp án đúng cho từng câu hỏi. Sử dụng cùng nhãn với bản chụp (Q1, Q2, 1, 2…).","ans.add":"Thêm câu hỏi","ans.remove":"Xóa",
    "import.title":"Nhập từ Pedalion (tùy chọn)","import.desc":"Tải tệp JSON phiếu bài tập Pedalion để điền sẵn thông tin bài tập. Skorz vẫn hoạt động bình thường khi không có Pedalion.","import.worksheet":"Tệp JSON phiếu bài tập","import.load":"Tải phiếu bài tập","import.paste":"Hoặc dán JSON phiếu bài tập",
    "save.draft":"Lưu bản nháp","save.next":"Lưu và chuyển sang chụp",
    "cap.badge":"Bước 2 / 3","cap.title":"Chụp bài làm của học sinh","cap.lead":"Chụp ảnh hoặc quay video bài làm của học sinh, hoặc tải tệp lên. Bạn có thể chụp lại trước khi lưu.",
    "cap.assignment":"Bài tập","cap.upload":"Tải ảnh hoặc video lên","cap.useCamera":"Dùng máy ảnh","cap.retake":"Chụp lại","cap.switch":"Đổi máy ảnh","cap.startRec":"Bắt đầu ghi","cap.stopRec":"Dừng ghi","cap.save":"Lưu và chuyển sang xem lại",
    "rev.badge":"Bước 3 / 3","rev.title":"Xem lại và xác nhận","rev.lead":"Kiểm tra các đáp án được phát hiện, điều chỉnh điểm nếu cần, sau đó xác nhận điểm số.",
    "rev.loading":"Đang tải phần xem lại…","rev.student":"Học sinh","rev.assignment":"Bài tập","rev.subject":"Môn học","rev.gradeLevel":"Khối / lớp","rev.date":"Ngày","rev.noCapture":"Chưa tải bản chụp nào.",
    "rev.confirmedScore":"Điểm xác nhận","rev.teacherName":"Tên giáo viên","rev.teacherComment":"Nhận xét của giáo viên","rev.aiGrade":"Chấm bằng AI","rev.aiWriting":"AI chấm viết","rev.aiOpenMath":"AI chấm toán mở",
    "rev.exportEmail":"Xuất email (tạm)","rev.exportSms":"Xuất SMS (tạm)","rev.confirmSave":"Xác nhận và lưu","rev.copyMessage":"Sao chép tin nhắn cho học sinh","rev.downloadMessage":"Tải tin nhắn","rev.emailDraft":"Bản nháp email",
    "priv.title":"Quyền riêng tư & dữ liệu cục bộ","priv.lead":"Skorz được thiết kế để giữ bài làm của học sinh trên thiết bị, trừ khi bạn chọn chia sẻ.",
    "priv.h1":"Mặc định lưu cục bộ","priv.p1":"Bài tập, bản chụp và bản nháp được lưu trên thiết bị này. Skorz không yêu cầu tài khoản để chấm bài.",
    "priv.h2":"Khi dữ liệu rời khỏi thiết bị của bạn","priv.p2":"Dữ liệu chỉ được gửi khi bạn chọn thao tác cần thiết, chẳng hạn như kết nối đồng bộ PASMS hoặc dùng tùy chọn chấm điểm AI.",
    "priv.h3":"Quyền kiểm soát của bạn","priv.p3":"Bạn có thể xem lại mọi điểm số trước khi lưu. Bạn quyết định giữ lại, xuất hoặc đồng bộ nội dung nào.",
    "terms.title":"Điều khoản","terms.lead":"Các điều khoản đơn giản khi sử dụng Skorz.",
    "terms.h1":"Trách nhiệm của giáo viên","terms.p1":"Skorz hỗ trợ chấm điểm. Giáo viên nên xem lại kết quả trước khi xác nhận và lưu điểm.",
    "terms.h2":"Lưu trữ cục bộ","terms.p2":"Bạn chịu trách nhiệm quản lý các tệp và dữ liệu được lưu trên thiết bị của mình.",
    "terms.h3":"Khả dụng","terms.p3":"Skorz được cung cấp nguyên trạng và các tính năng có thể thay đổi theo thời gian.",
    "mode.light":"Sáng","mode.dark":"Tối","logout":"Đăng xuất","loggedOut":"Đã đăng xuất trên thiết bị này.","btn.cancel":"Hủy","btn.back":"Quay lại","lang.label":"Ngôn ngữ","theme.label":"Chủ đề màu",
    "msg.selectAssignment":"Vui lòng chọn một bài tập.","msg.captureFirst":"Vui lòng chụp hoặc tải lên tệp trước.","msg.saved":"Đã lưu. Đang mở trang xem lại…","msg.noAssignment":"Không tìm thấy bài tập hoặc tệp phương tiện. Vui lòng bắt đầu từ bước chụp.","msg.loadFail":"Không thể tải dữ liệu xem lại.","msg.confirmed":"Đã xác nhận và lưu điểm.","msg.needCamera":"Máy ảnh không khả dụng trong trình duyệt này.","msg.cameraDenied":"Quyền truy cập máy ảnh bị từ chối hoặc không khả dụng.","gb.title":"Sổ điểm","gb.lead":"Các điểm đã xác nhận được lưu trên thiết bị này. Mỗi mục gồm tin nhắn phản hồi cho học sinh kèm câu sai, sẵn sàng đồng bộ PASMS.","gb.exportCsv":"Xuất CSV sổ điểm","gb.copyAll":"Sao chép tất cả tin nhắn"
  };
  T.th = {
    "skip":"ข้ามไปยังเนื้อหาหลัก","nav.home":"หน้าแรก","nav.assignment":"งานที่มอบหมาย","nav.capture":"ถ่ายภาพ","nav.review":"ตรวจสอบ","nav.gradebook":"สมุดคะแนน",
    "hero.title.a":"สแกน ให้คะแนน ","hero.title.b":"เสร็จสิ้น",
    "hero.desc":"Skorz ช่วยให้ครูสร้างงานที่มอบหมาย ถ่ายภาพหรือวิดีโองานของนักเรียน ตรวจสอบคะแนนทุกข้อก่อนบันทึก และซิงก์ผลลัพธ์ที่ยืนยันแล้วไปยัง PASMS ใช้งานร่วมกับ Pedalion ได้ และสามารถใช้งานแยกเดี่ยวได้",
    "hero.start":"เริ่มให้คะแนน","hero.capture":"ถ่ายงานนักเรียน",
    "workflow":"ขั้นตอนการทำงาน","step1.title":"สร้าง","step1.desc":"สร้างหรือนำเข้างานที่มอบหมายและเฉลย","step2.title":"ถ่ายภาพ","step2.desc":"อัปโหลดรูปภาพ วิดีโอ หรือกระดาษคำตอบแบบเติมวงกลม","step3.title":"ยืนยัน","step3.desc":"ตรวจสอบทุกข้อ จากนั้นบันทึกหรือซิงก์",
    "card.pasms.tag":"PASMS","card.pasms.title":"ซิงก์คะแนนที่ยืนยันแล้ว","card.pasms.desc":"เชื่อมต่อบัญชี PASMS จากหน้าตรวจสอบเพื่อส่งผลลัพธ์ที่ยืนยันแล้วเข้าสู่กระบวนการของโรงเรียน","card.pasms.link":"เปิดการตรวจสอบและซิงก์",
    "card.pedalion.tag":"Pedalion","card.pedalion.title":"นำเข้าข้อมูลใบงาน","card.pedalion.desc":"โหลดรายละเอียดใบงานจาก Pedalion เพื่อกรอกข้อมูลงานที่มอบหมายล่วงหน้าและให้การให้คะแนนสอดคล้องกัน","card.pedalion.link":"นำเข้าใบงาน",
    "card.local.tag":"เน้นข้อมูลในเครื่อง","card.local.title":"ใช้งานได้โดยไม่ติดตาม","card.local.desc":"งานที่มอบหมายและงานที่ถ่ายไว้จะเก็บอยู่ในอุปกรณ์นี้ ระบบจะใช้เครือข่ายเฉพาะเมื่อคุณเลือกซิงก์หรือใช้การให้คะแนนด้วย AI","card.local.link":"รายละเอียดความเป็นส่วนตัว",
    "footer.privacy":"ความเป็นส่วนตัวและข้อมูลในเครื่อง","footer.terms":"ข้อกำหนด",
    "asst.badge":"ขั้นตอนที่ 1 จาก 3","asst.title":"สร้างงานที่มอบหมาย","asst.lead":"ตั้งค่าเฉลย Skorz จะใช้เฉลยนี้ในการให้คะแนนเมื่อคุณตรวจสอบงานที่ถ่ายไว้",
    "field.student":"ชื่อนักเรียน","field.assignment":"ชื่องานที่มอบหมาย","field.subject":"วิชา","field.date":"วันที่","field.gradeLevel":"ระดับชั้น / ห้องเรียน","field.gradeSystem":"ระบบให้คะแนน","field.totalPoints":"คะแนนเต็ม","field.notes":"หมายเหตุ (ไม่บังคับ)",
    "ph.student":"เช่น สมชาย ใจดี","ph.assignment":"เช่น การบ้านคณิตศาสตร์ 5","ph.subject":"เช่น คณิตศาสตร์","ph.gradeLevel":"เช่น ป.4 หรือ Apple","ph.notes":"หมายเหตุสำหรับงานนี้",
    "ans.title":"เฉลย","ans.desc":"กรอกคำตอบที่ถูกต้องสำหรับแต่ละข้อ ใช้ป้ายกำกับเดียวกับที่ทำเครื่องหมายในงานที่ถ่าย (Q1, Q2, 1, 2…)","ans.add":"เพิ่มข้อ","ans.remove":"ลบ",
    "import.title":"นำเข้าจาก Pedalion (ไม่บังคับ)","import.desc":"โหลดไฟล์ JSON ใบงานจาก Pedalion เพื่อกรอกข้อมูลงานล่วงหน้า Skorz ยังคงใช้งานได้แม้ไม่มี Pedalion","import.worksheet":"ไฟล์ JSON ใบงาน","import.load":"โหลดใบงาน","import.paste":"หรือวาง JSON ใบงาน",
    "save.draft":"บันทึกแบบร่าง","save.next":"บันทึกและไปที่การถ่ายภาพ",
    "cap.badge":"ขั้นตอนที่ 2 จาก 3","cap.title":"ถ่ายงานของนักเรียน","cap.lead":"ถ่ายภาพหรือวิดีโองานของนักเรียน หรืออัปโหลดไฟล์ คุณสามารถถ่ายใหม่ก่อนบันทึกได้",
    "cap.assignment":"งานที่มอบหมาย","cap.upload":"อัปโหลดภาพหรือวิดีโอ","cap.useCamera":"ใช้กล้อง","cap.retake":"ถ่ายใหม่","cap.switch":"สลับกล้อง","cap.startRec":"เริ่มบันทึก","cap.stopRec":"หยุดบันทึก","cap.save":"บันทึกและไปที่การตรวจสอบ",
    "rev.badge":"ขั้นตอนที่ 3 จาก 3","rev.title":"ตรวจสอบและยืนยัน","rev.lead":"ตรวจคำตอบที่ตรวจพบ ปรับคะแนนหากจำเป็น แล้วจึงยืนยันคะแนน",
    "rev.loading":"กำลังโหลดหน้าตรวจสอบ…","rev.student":"นักเรียน","rev.assignment":"งานที่มอบหมาย","rev.subject":"วิชา","rev.gradeLevel":"ระดับชั้น","rev.date":"วันที่","rev.noCapture":"ยังไม่ได้โหลดงานที่ถ่ายไว้",
    "rev.confirmedScore":"คะแนนที่ยืนยัน","rev.teacherName":"ชื่อครู","rev.teacherComment":"ความคิดเห็นของครู","rev.aiGrade":"ให้คะแนนด้วย AI","rev.aiWriting":"AI ตรวจงานเขียน","rev.aiOpenMath":"AI ตรวจคณิตศาสตร์ปลายเปิด",
    "rev.exportEmail":"ส่งออกอีเมล (ตัวอย่าง)","rev.exportSms":"ส่งออก SMS (ตัวอย่าง)","rev.confirmSave":"ยืนยันและบันทึก","rev.copyMessage":"คัดลอกข้อความถึงนักเรียน","rev.downloadMessage":"ดาวน์โหลดข้อความ","rev.emailDraft":"ร่างอีเมล",
    "priv.title":"ความเป็นส่วนตัวและข้อมูลในเครื่อง","priv.lead":"Skorz ออกแบบมาเพื่อเก็บงานของนักเรียนไว้ในเครื่อง เว้นแต่คุณจะเลือกแชร์",
    "priv.h1":"เก็บในเครื่องเป็นค่าเริ่มต้น","priv.p1":"งานที่มอบหมาย งานที่ถ่าย และแบบร่างจะถูกเก็บไว้ในอุปกรณ์นี้ Skorz ไม่จำเป็นต้องมีบัญชีเพื่อให้คะแนนงาน",
    "priv.h2":"เมื่อข้อมูลออกจากอุปกรณ์ของคุณ","priv.p2":"ข้อมูลจะถูกส่งเฉพาะเมื่อคุณเลือกการทำงานที่จำเป็น เช่น การเชื่อมต่อการซิงก์ PASMS หรือการใช้ตัวเลือกให้คะแนนด้วย AI",
    "priv.h3":"คุณควบคุมได้","priv.p3":"คุณสามารถตรวจสอบคะแนนทุกข้อก่อนบันทึก และตัดสินใจได้ว่าจะเก็บ ส่งออก หรือซิงก์อะไรบ้าง",
    "terms.title":"ข้อกำหนด","terms.lead":"ข้อกำหนดแบบย่อสำหรับการใช้งาน Skorz",
    "terms.h1":"ความรับผิดชอบของครู","terms.p1":"Skorz เป็นเครื่องมือช่วยให้คะแนน ครูควรตรวจสอบผลลัพธ์ก่อนยืนยันและบันทึกคะแนน",
    "terms.h2":"การจัดเก็บในเครื่อง","terms.p2":"คุณมีหน้าที่จัดการไฟล์และข้อมูลที่จัดเก็บไว้ในอุปกรณ์ของคุณ",
    "terms.h3":"ความพร้อมใช้งาน","terms.p3":"Skorz ให้บริการตามสภาพที่เป็นอยู่ และคุณลักษณะอาจมีการเปลี่ยนแปลงได้ตามเวลา",
    "mode.light":"สว่าง","mode.dark":"มืด","logout":"ออกจากระบบ","loggedOut":"ออกจากระบบบนอุปกรณ์นี้แล้ว","btn.cancel":"ยกเลิก","btn.back":"กลับ","lang.label":"ภาษา","theme.label":"ธีมสี",
    "msg.selectAssignment":"โปรดเลือกงานที่มอบหมาย","msg.captureFirst":"โปรดถ่ายภาพหรืออัปโหลดไฟล์ก่อน","msg.saved":"บันทึกแล้ว กำลังเปิดหน้าตรวจสอบ…","msg.noAssignment":"ไม่พบงานที่มอบหมายหรือสื่อ โปรดเริ่มจากขั้นตอนถ่ายภาพ","msg.loadFail":"ไม่สามารถโหลดข้อมูลการตรวจสอบได้","msg.confirmed":"ยืนยันและบันทึกคะแนนแล้ว","msg.needCamera":"ไม่สามารถใช้กล้องในเบราว์เซอร์นี้ได้","msg.cameraDenied":"การเข้าถึงกล้องถูกปฏิเสธหรือไม่พร้อมใช้งาน","gb.title":"สมุดคะแนน","gb.lead":"คะแนนที่ยืนยันแล้วถูกบันทึกไว้ในอุปกรณ์นี้ แต่ละรายการมีข้อความติชมพร้อมข้อที่ผิด สำหรับซิงก์กับ PASMS","gb.exportCsv":"ส่งออก CSV สมุดคะแนน","gb.copyAll":"คัดลอกข้อความทั้งหมด"
  };
  T.km = {
    "skip":"រំលងទៅមាតិកាចម្បង","nav.home":"ទំព័រដើម","nav.assignment":"កិច្ចការ","nav.capture":"ថត","nav.review":"ពិនិត្យ","nav.gradebook":"សៀវភៅពិន្ទុ",
    "hero.title.a":"ស្កេន។ ដាក់ពិន្ទុ។ ","hero.title.b":"រួចរាល់។",
    "hero.desc":"Skorz ជួយគ្រូបង្រៀនបង្កើតកិច្ចការ ថតស្នាដៃសិស្សតាមរូបថត ឬវីដេអូ ពិនិត្យពិន្ទុគ្រប់សំណួរមុនពេលរក្សាទុក និងធ្វើសមកាលកម្មលទ្ធផលដែលបានបញ្ជាក់ទៅ PASMS។ វាដំណើរការជាមួយ Pedalion ហើយក៏អាចប្រើដោយឯករាជ្យបានផងដែរ។",
    "hero.start":"ចាប់ផ្តើមដាក់ពិន្ទុ","hero.capture":"ថតស្នាដៃ",
    "workflow":"លំហូរការងារ","step1.title":"បង្កើត","step1.desc":"បង្កើត ឬនាំចូលកិច្ចការ និងកូនសោចម្លើយ។","step2.title":"ថត","step2.desc":"ផ្ទុកឡើងរូបថត វីដេអូ ឬសន្លឹកចម្លើយ។","step3.title":"បញ្ជាក់","step3.desc":"ពិនិត្យគ្រប់សំណួរ រួចរក្សាទុក ឬធ្វើសមកាលកម្ម។",
    "card.pasms.tag":"PASMS","card.pasms.title":"ធ្វើសមកាលកម្មពិន្ទុដែលបានបញ្ជាក់","card.pasms.desc":"ភ្ជាប់គណនី PASMS ពីទំព័រពិនិត្យ ដើម្បីផ្ញើលទ្ធផលដែលបានបញ្ជាក់ទៅក្នុងលំហូរការងាររបស់សាលា។","card.pasms.link":"បើកការពិនិត្យ និងសមកាលកម្ម",
    "card.pedalion.tag":"Pedalion","card.pedalion.title":"នាំចូលបរិបទសន្លឹកកិច្ចការ","card.pedalion.desc":"ផ្ទុកព័ត៌មានលម្អិតសន្លឹកកិច្ចការ Pedalion ដើម្បីបំពេញព័ត៌មានកិច្ចការជាមុន និងរក្សាភាពស្របគ្នានៃការដាក់ពិន្ទុ។","card.pedalion.link":"នាំចូលសន្លឹកកិច្ចការ",
    "card.local.tag":"ក្នុងឧបករណ៍ជាមុន","card.local.title":"ដំណើរការដោយមិនតាមដាន","card.local.desc":"កិច្ចការ និងស្នាដៃដែលបានថតត្រូវបានរក្សាទុកនៅលើឧបករណ៍នេះ។ បណ្តាញត្រូវបានប្រើតែនៅពេលអ្នកជ្រើសរើសសមកាលកម្ម ឬដាក់ពិន្ទុដោយ AI ប៉ុណ្ណោះ។","card.local.link":"ព័ត៌មានឯកជនភាព",
    "footer.privacy":"ឯកជនភាព និងទិន្នន័យក្នុងឧបករណ៍","footer.terms":"លក្ខខណ្ឌ",
    "asst.badge":"ជំហាន 1 ក្នុងចំណោម 3","asst.title":"បង្កើតកិច្ចការ","asst.lead":"កំណត់កូនសោចម្លើយ។ Skorz នឹងដាក់ពិន្ទុតាមនេះនៅពេលអ្នកពិនិត្យការថត។",
    "field.student":"ឈ្មោះសិស្ស","field.assignment":"ឈ្មោះកិច្ចការ","field.subject":"មុខវិជ្ជា","field.date":"កាលបរិច្ឆេទ","field.gradeLevel":"កម្រិតថ្នាក់ / ថ្នាក់រៀន","field.gradeSystem":"ប្រព័ន្ធដាក់ពិន្ទុ","field.totalPoints":"ពិន្ទុអតិបរមា","field.notes":"កំណត់ចំណាំ (ជម្រើស)",
    "ph.student":"ឧ. សុខ ដារ៉ា","ph.assignment":"ឧ. កិច្ចការគណិតវិទ្យា 5","ph.subject":"ឧ. គណិតវិទ្យា","ph.gradeLevel":"ឧ. ថ្នាក់ទី 4 ឬ Apple","ph.notes":"កំណត់ចំណាំសម្រាប់កិច្ចការនេះ",
    "ans.title":"កូនសោចម្លើយ","ans.desc":"បញ្ចូលចម្លើយត្រឹមត្រូវសម្រាប់សំណួរនីមួយៗ។ ប្រើស្លាកដូចគ្នានឹងដែលអ្នកសម្គាល់លើការថត (Q1, Q2, 1, 2…)។","ans.add":"បន្ថែមសំណួរ","ans.remove":"លុប",
    "import.title":"នាំចូលពី Pedalion (ជម្រើស)","import.desc":"ផ្ទុកឯកសារ JSON សន្លឹកកិច្ចការ Pedalion ដើម្បីបំពេញព័ត៌មានកិច្ចការជាមុន។ Skorz នៅតែដំណើរការបានដោយគ្មាន Pedalion។","import.worksheet":"ឯកសារ JSON សន្លឹកកិច្ចការ","import.load":"ផ្ទុកសន្លឹកកិច្ចការ","import.paste":"ឬបិទភ្ជាប់ JSON សន្លឹកកិច្ចការ",
    "save.draft":"រក្សាទុកព្រាង","save.next":"រក្សាទុក ហើយទៅកាន់ការថត",
    "cap.badge":"ជំហាន 2 ក្នុងចំណោម 3","cap.title":"ថតស្នាដៃសិស្ស","cap.lead":"ថតរូប ឬវីដេអូស្នាដៃសិស្ស ឬផ្ទុកឯកសារឡើង។ អ្នកអាចថតម្តងទៀតមុនពេលរក្សាទុក។",
    "cap.assignment":"កិច្ចការ","cap.upload":"ផ្ទុករូបថត ឬវីដេអូឡើង","cap.useCamera":"ប្រើកាមេរ៉ា","cap.retake":"ថតម្តងទៀត","cap.switch":"ប្តូរកាមេរ៉ា","cap.startRec":"ចាប់ផ្តើមថត","cap.stopRec":"បញ្ឈប់ការថត","cap.save":"រក្សាទុក ហើយទៅកាន់ការពិនិត្យ",
    "rev.badge":"ជំហាន 3 ក្នុងចំណោម 3","rev.title":"ពិនិត្យ និងបញ្ជាក់","rev.lead":"ពិនិត្យចម្លើយដែលបានរកឃើញ កែតម្រូវពិន្ទុបើចាំបាច់ រួចបញ្ជាក់ពិន្ទុ។",
    "rev.loading":"កំពុងផ្ទុកការពិនិត្យ…","rev.student":"សិស្ស","rev.assignment":"កិច្ចការ","rev.subject":"មុខវិជ្ជា","rev.gradeLevel":"កម្រិតថ្នាក់","rev.date":"កាលបរិច្ឆេទ","rev.noCapture":"មិនមានការថតដែលបានផ្ទុកទេ។",
    "rev.confirmedScore":"ពិន្ទុដែលបានបញ្ជាក់","rev.teacherName":"ឈ្មោះគ្រូ","rev.teacherComment":"មតិយោបល់របស់គ្រូ","rev.aiGrade":"ដាក់ពិន្ទុដោយ AI","rev.aiWriting":"AI ពិនិត្យការសរសេរ","rev.aiOpenMath":"AI ពិនិត្យគណិតវិទ្យាបើកចំហ",
    "rev.exportEmail":"នាំចេញអ៊ីមែល (សាកល្បង)","rev.exportSms":"នាំចេញ SMS (សាកល្បង)","rev.confirmSave":"បញ្ជាក់ និងរក្សាទុក","rev.copyMessage":"ចម្លងសារសិស្ស","rev.downloadMessage":"ទាញយកសារ","rev.emailDraft":"សេចក្តីព្រាងអ៊ីមែល",
    "priv.title":"ឯកជនភាព និងទិន្នន័យក្នុងឧបករណ៍","priv.lead":"Skorz ត្រូវបានរចនាឡើងដើម្បីរក្សាស្នាដៃសិស្សនៅក្នុងឧបករណ៍ លុះត្រាតែអ្នកជ្រើសរើសចែករំលែក។",
    "priv.h1":"រក្សាទុកក្នុងឧបករណ៍តាមលំនាំដើម","priv.p1":"កិច្ចការ ការថត និងព្រាងត្រូវបានរក្សាទុកនៅលើឧបករណ៍នេះ។ Skorz មិនតម្រូវឱ្យមានគណនីដើម្បីដាក់ពិន្ទុទេ។",
    "priv.h2":"នៅពេលទិន្នន័យចេញពីឧបករណ៍របស់អ្នក","priv.p2":"ទិន្នន័យត្រូវបានផ្ញើតែនៅពេលអ្នកជ្រើសរើសសកម្មភាពដែលត្រូវការ វា ដូចជាការភ្ជាប់សមកាលកម្ម PASMS ឬប្រើជម្រើសដាក់ពិន្ទុ AI។",
    "priv.h3":"ការគ្រប់គ្រងរបស់អ្នក","priv.p3":"អ្នកអាចពិនិត្យពិន្ទុគ្រប់ករណីមុនពេលរក្សាទុក។ អ្នកជាអ្នកសម្រេចចិត្តថាតើត្រូវរក្សាទុក នាំចេញ ឬធ្វើសមកាលកម្មអ្វីខ្លះ។",
    "terms.title":"លក្ខខណ្ឌ","terms.lead":"លក្ខខណ្ឌសាមញ្ញសម្រាប់ការប្រើប្រាស់ Skorz។",
    "terms.h1":"ទំនួលខុសត្រូវរបស់គ្រូ","terms.p1":"Skorz ផ្តល់ជំនួយក្នុងការដាក់ពិន្ទុ។ គ្រូគួរតែពិនិត្យលទ្ធផលមុនពេលបញ្ជាក់ និងរក្សាទុកពិន្ទុ។",
    "terms.h2":"ការផ្ទុកក្នុងឧបករណ៍","terms.p2":"អ្នកទទួលខុសត្រូវក្នុងការគ្រប់គ្រងឯកសារ និងទិន្នន័យដែលរក្សាទុកនៅលើឧបករណ៍របស់អ្នក។",
    "terms.h3":"ភាពអាចប្រើបាន","terms.p3":"Skorz ត្រូវបានផ្តល់ជូនតាមស្ថានភាពមានស្រាប់ ហើយមុខងារអាចផ្លាស់ប្តូរតាមពេលវេលា។",
    "mode.light":"ភ្លឺ","mode.dark":"ងងឹត","logout":"ចាកចេញ","loggedOut":"បានចាកចេញពីឧបករណ៍នេះ។","btn.cancel":"បោះបង់","btn.back":"ថយក្រោយ","lang.label":"ភាសា","theme.label":"ពណ៌រូបរាង",
    "msg.selectAssignment":"សូមជ្រើសរើសកិច្ចការ។","msg.captureFirst":"សូមថត ឬផ្ទុកឯកសារឡើងជាមុនសិន។","msg.saved":"បានរក្សាទុក។ កំពុងបើកទំព័រពិនិត្យ…","msg.noAssignment":"រកមិនឃើញកិច្ចការ ឬមេឌៀទេ។ សូមចាប់ផ្តើមពីការថត។","msg.loadFail":"មិនអាចផ្ទុកទិន្នន័យពិនិត្យបានទេ។","msg.confirmed":"បានបញ្ជាក់ និងរក្សាទុកពិន្ទុ។","msg.needCamera":"មិនអាចប្រើកាមេរ៉ានៅក្នុងកម្មវិធីរុករកនេះបានទេ។","msg.cameraDenied":"ការចូលប្រើកាមេរ៉ាត្រូវបានបដិសេធ ឬមិនអាចប្រើបាន។","gb.title":"សៀវភៅពិន្ទុ","gb.lead":"ពិន្ទុដែលបានបញ្ជាក់ត្រូវបានរក្សាទុកនៅលើឧបករណ៍នេះ។ កំណត់ត្រានីមួយៗមានសារមតិកែលម្អសម្រាប់សិស្ស រួមទាំងធាតុដែលខុស សម្រាប់សមកាលកម្ម PASMS។","gb.exportCsv":"នាំចេញ CSV សៀវភៅពិន្ទុ","gb.copyAll":"ចម្លងសារទាំងអស់"
  };
  T.id = {
    "skip":"Lewati ke konten utama","nav.home":"Beranda","nav.assignment":"Tugas","nav.capture":"Ambil","nav.review":"Tinjau","nav.gradebook":"Buku nilai",
    "hero.title.a":"Pindai. Nilai. ","hero.title.b":"Selesai.",
    "hero.desc":"Skorz membantu guru membuat tugas, mengambil pekerjaan siswa dari foto atau video, meninjau setiap nilai sebelum disimpan, dan menyinkronkan hasil yang telah dikonfirmasi ke PASMS. Aplikasi ini bekerja bersama Pedalion dan tetap dapat digunakan secara mandiri.",
    "hero.start":"Mulai menilai","hero.capture":"Ambil pekerjaan",
    "workflow":"Alur kerja","step1.title":"Buat","step1.desc":"Buat atau impor tugas dan kunci jawaban.","step2.title":"Ambil","step2.desc":"Unggah foto, video, atau lembar jawaban gelembung.","step3.title":"Konfirmasi","step3.desc":"Tinjau setiap soal, lalu simpan atau sinkronkan.",
    "card.pasms.tag":"PASMS","card.pasms.title":"Sinkronkan nilai yang dikonfirmasi","card.pasms.desc":"Hubungkan akun PASMS dari halaman Tinjau untuk mengirim hasil yang telah dikonfirmasi ke alur kerja sekolah.","card.pasms.link":"Buka tinjau & sinkronkan",
    "card.pedalion.tag":"Pedalion","card.pedalion.title":"Impor konteks lembar kerja","card.pedalion.desc":"Muat detail lembar kerja Pedalion untuk mengisi metadata tugas secara otomatis dan menjaga penilaian tetap selaras.","card.pedalion.link":"Impor lembar kerja",
    "card.local.tag":"Utamakan lokal","card.local.title":"Bekerja tanpa pelacakan","card.local.desc":"Tugas dan hasil tangkapan tetap tersimpan di perangkat ini. Jaringan hanya digunakan saat Anda memilih sinkronisasi atau penilaian AI.","card.local.link":"Detail privasi",
    "footer.privacy":"Privasi & data lokal","footer.terms":"Ketentuan",
    "asst.badge":"Langkah 1 dari 3","asst.title":"Buat tugas","asst.lead":"Siapkan kunci jawaban. Skorz akan menilai berdasarkan ini saat Anda meninjau hasil tangkapan.",
    "field.student":"Nama siswa","field.assignment":"Nama tugas","field.subject":"Mata pelajaran","field.date":"Tanggal","field.gradeLevel":"Kelas / tingkat","field.gradeSystem":"Sistem penilaian","field.totalPoints":"Total poin maksimum","field.notes":"Catatan (opsional)",
    "ph.student":"mis. Budi Santoso","ph.assignment":"mis. PR Matematika 5","ph.subject":"mis. Matematika","ph.gradeLevel":"mis. Kelas 4 atau Apple","ph.notes":"Catatan untuk tugas ini",
    "ans.title":"Kunci jawaban","ans.desc":"Masukkan jawaban benar untuk setiap soal. Gunakan label yang sama dengan yang Anda tandai pada hasil tangkapan (Q1, Q2, 1, 2…).","ans.add":"Tambah soal","ans.remove":"Hapus",
    "import.title":"Impor dari Pedalion (opsional)","import.desc":"Muat JSON lembar kerja Pedalion untuk mengisi detail tugas secara otomatis. Skorz tetap berfungsi tanpa Pedalion.","import.worksheet":"File JSON lembar kerja","import.load":"Muat lembar kerja","import.paste":"Atau tempel JSON lembar kerja",
    "save.draft":"Simpan draf","save.next":"Simpan & lanjut ke pengambilan",
    "cap.badge":"Langkah 2 dari 3","cap.title":"Ambil pekerjaan siswa","cap.lead":"Ambil foto atau video pekerjaan siswa, atau unggah file. Anda dapat mengambil ulang sebelum menyimpan.",
    "cap.assignment":"Tugas","cap.upload":"Unggah foto atau video","cap.useCamera":"Gunakan kamera","cap.retake":"Ambil ulang","cap.switch":"Ganti kamera","cap.startRec":"Mulai merekam","cap.stopRec":"Hentikan rekaman","cap.save":"Simpan & lanjut ke tinjauan",
    "rev.badge":"Langkah 3 dari 3","rev.title":"Tinjau dan konfirmasi","rev.lead":"Periksa jawaban yang terdeteksi, sesuaikan nilai jika perlu, lalu konfirmasi nilai.",
    "rev.loading":"Memuat tinjauan…","rev.student":"Siswa","rev.assignment":"Tugas","rev.subject":"Mata pelajaran","rev.gradeLevel":"Kelas","rev.date":"Tanggal","rev.noCapture":"Belum ada tangkapan yang dimuat.",
    "rev.confirmedScore":"Nilai yang dikonfirmasi","rev.teacherName":"Nama guru","rev.teacherComment":"Komentar guru","rev.aiGrade":"Nilai dengan AI","rev.aiWriting":"AI menilai tulisan","rev.aiOpenMath":"AI menilai matematika terbuka",
    "rev.exportEmail":"Ekspor email (contoh)","rev.exportSms":"Ekspor SMS (contoh)","rev.confirmSave":"Konfirmasi dan simpan","rev.copyMessage":"Salin pesan siswa","rev.downloadMessage":"Unduh pesan","rev.emailDraft":"Draf email",
    "priv.title":"Privasi & data lokal","priv.lead":"Skorz dirancang untuk menyimpan pekerjaan siswa secara lokal kecuali Anda memilih untuk membagikannya.",
    "priv.h1":"Lokal secara default","priv.p1":"Tugas, tangkapan, dan draf disimpan di perangkat ini. Skorz tidak memerlukan akun untuk menilai pekerjaan.",
    "priv.h2":"Kapan data meninggalkan perangkat Anda","priv.p2":"Data hanya dikirim saat Anda memilih tindakan yang memerlukannya, seperti menghubungkan sinkronisasi PASMS atau menggunakan opsi penilaian AI.",
    "priv.h3":"Kendali Anda","priv.p3":"Anda dapat meninjau setiap nilai sebelum menyimpan. Anda yang memutuskan apa yang akan disimpan, diekspor, atau disinkronkan.",
    "terms.title":"Ketentuan","terms.lead":"Ketentuan sederhana untuk menggunakan Skorz.",
    "terms.h1":"Tanggung jawab guru","terms.p1":"Skorz memberikan bantuan penilaian. Guru sebaiknya meninjau hasil sebelum mengonfirmasi dan menyimpan nilai.",
    "terms.h2":"Penyimpanan lokal","terms.p2":"Anda bertanggung jawab untuk mengelola file dan data yang disimpan di perangkat Anda.",
    "terms.h3":"Ketersediaan","terms.p3":"Skorz disediakan apa adanya, dan fitur dapat berubah dari waktu ke waktu.",
    "mode.light":"Terang","mode.dark":"Gelap","logout":"Keluar","loggedOut":"Berhasil keluar di perangkat ini.","btn.cancel":"Batal","btn.back":"Kembali","lang.label":"Bahasa","theme.label":"Tema warna",
    "msg.selectAssignment":"Silakan pilih tugas.","msg.captureFirst":"Silakan ambil atau unggah file terlebih dahulu.","msg.saved":"Tersimpan. Membuka tinjauan…","msg.noAssignment":"Tugas atau media tidak ditemukan. Silakan mulai dari pengambilan.","msg.loadFail":"Tidak dapat memuat data tinjauan.","msg.confirmed":"Nilai telah dikonfirmasi dan disimpan.","msg.needCamera":"Akses kamera tidak tersedia di browser ini.","msg.cameraDenied":"Akses kamera ditolak atau tidak tersedia.","gb.title":"Buku nilai","gb.lead":"Nilai yang dikonfirmasi disimpan di perangkat ini. Setiap entri menyertakan pesan umpan balik siswa dengan item yang salah, siap disinkronkan ke PASMS.","gb.exportCsv":"Ekspor CSV buku nilai","gb.copyAll":"Salin semua pesan"
  };
  T.ja = {
    "skip":"メインコンテンツへスキップ","nav.home":"ホーム","nav.assignment":"課題","nav.capture":"撮影","nav.review":"確認","nav.gradebook":"成績表",
    "hero.title.a":"スキャン。採点。","hero.title.b":"完了。",
    "hero.desc":"Skorz は、教師が課題を作成し、写真や動画から生徒の提出物を取り込み、保存前にすべての採点結果を確認し、確定した成績を PASMS に同期できるようにします。Pedalion と連携でき、単独でも利用できます。",
    "hero.start":"採点を開始","hero.capture":"提出物を取り込む",
    "workflow":"ワークフロー","step1.title":"作成","step1.desc":"課題と解答を作成または取り込みます。","step2.title":"取り込み","step2.desc":"写真、動画、またはマークシートをアップロードします。","step3.title":"確定","step3.desc":"各問題を確認してから、保存または同期します。",
    "card.pasms.tag":"PASMS","card.pasms.title":"確定済み成績を同期","card.pasms.desc":"確認ページから PASMS アカウントに接続し、確定した結果を学校のワークフローに送信します。","card.pasms.link":"確認と同期を開く",
    "card.pedalion.tag":"Pedalion","card.pedalion.title":"ワークシート情報を取り込む","card.pedalion.desc":"Pedalion のワークシート詳細を読み込み、課題情報を自動入力して採点内容を揃えます。","card.pedalion.link":"ワークシートを取り込む",
    "card.local.tag":"ローカル優先","card.local.title":"追跡なしで動作","card.local.desc":"課題と取り込んだ提出物はこの端末に保存されます。ネットワークは、同期や AI 採点を選択した場合にのみ使用されます。","card.local.link":"プライバシーの詳細",
    "footer.privacy":"プライバシーとローカルデータ","footer.terms":"利用規約",
    "asst.badge":"ステップ 1 / 3","asst.title":"課題を作成","asst.lead":"解答を設定します。取り込みを確認する際、Skorz はこの解答に基づいて採点します。",
    "field.student":"生徒名","field.assignment":"課題名","field.subject":"科目","field.date":"日付","field.gradeLevel":"学年 / クラス","field.gradeSystem":"採点方式","field.totalPoints":"満点","field.notes":"メモ（任意）",
    "ph.student":"例：山田 太郎","ph.assignment":"例：算数 宿題 5","ph.subject":"例：算数","ph.gradeLevel":"例：4年生 または Apple","ph.notes":"この課題に関するメモ",
    "ans.title":"解答","ans.desc":"各問題の正解を入力してください。取り込み時に付けるラベル（Q1、Q2、1、2…）と同じものを使用してください。","ans.add":"問題を追加","ans.remove":"削除",
    "import.title":"Pedalion から取り込む（任意）","import.desc":"Pedalion のワークシート JSON を読み込んで課題情報を自動入力します。Pedalion がなくても Skorz は利用できます。","import.worksheet":"ワークシート JSON ファイル","import.load":"ワークシートを読み込む","import.paste":"またはワークシート JSON を貼り付け",
    "save.draft":"下書きを保存","save.next":"保存して撮影へ",
    "cap.badge":"ステップ 2 / 3","cap.title":"生徒の提出物を取り込む","cap.lead":"生徒の提出物を写真または動画で撮影するか、ファイルをアップロードします。保存前に撮り直せます。",
    "cap.assignment":"課題","cap.upload":"写真または動画をアップロード","cap.useCamera":"カメラを使用","cap.retake":"撮り直す","cap.switch":"カメラを切り替え","cap.startRec":"録画開始","cap.stopRec":"録画停止","cap.save":"保存して確認へ",
    "rev.badge":"ステップ 3 / 3","rev.title":"確認して確定","rev.lead":"検出された解答を確認し、必要に応じて点数を調整してから成績を確定します。",
    "rev.loading":"確認内容を読み込み中…","rev.student":"生徒","rev.assignment":"課題","rev.subject":"科目","rev.gradeLevel":"学年","rev.date":"日付","rev.noCapture":"取り込んだ内容がありません。",
    "rev.confirmedScore":"確定点数","rev.teacherName":"教師名","rev.teacherComment":"教師コメント","rev.aiGrade":"AI 採点","rev.aiWriting":"AI 記述採点","rev.aiOpenMath":"AI 数学記述採点",
    "rev.exportEmail":"メール書き出し（仮）","rev.exportSms":"SMS 書き出し（仮）","rev.confirmSave":"確定して保存","rev.copyMessage":"生徒向けメッセージをコピー","rev.downloadMessage":"メッセージをダウンロード","rev.emailDraft":"メール下書き",
    "priv.title":"プライバシーとローカルデータ","priv.lead":"Skorz は、共有を選択しない限り、生徒の提出物を端末内に保持するよう設計されています。",
    "priv.h1":"既定でローカル保存","priv.p1":"課題、取り込みデータ、下書きはこの端末に保存されます。採点にアカウントは不要です。",
    "priv.h2":"データが端末外に送信される場合","priv.p2":"PASMS 同期の接続や AI 採点オプションの使用など、必要な操作を選択した場合にのみデータが送信されます。",
    "priv.h3":"管理はユーザー自身","priv.p3":"保存前にすべての点数を確認できます。保持、書き出し、同期の対象はユーザーが決定します。",
    "terms.title":"利用規約","terms.lead":"Skorz を利用するための簡単な規約です。",
    "terms.h1":"教師の責任","terms.p1":"Skorz は採点を支援するツールです。教師は成績を確定・保存する前に結果を確認してください。",
    "terms.h2":"ローカル保存","terms.p2":"端末に保存されるファイルとデータの管理は、利用者の責任となります。",
    "terms.h3":"提供状況","terms.p3":"Skorz は現状のまま提供され、機能は今後変更される場合があります。",
    "mode.light":"ライト","mode.dark":"ダーク","logout":"ログアウト","loggedOut":"この端末からログアウトしました。","btn.cancel":"キャンセル","btn.back":"戻る","lang.label":"言語","theme.label":"カラーテーマ",
    "msg.selectAssignment":"課題を選択してください。","msg.captureFirst":"先にファイルを撮影またはアップロードしてください。","msg.saved":"保存しました。確認ページを開いています…","msg.noAssignment":"課題またはメディアが見つかりません。撮影から始めてください。","msg.loadFail":"確認データを読み込めませんでした。","msg.confirmed":"成績を確定して保存しました。","msg.needCamera":"このブラウザではカメラを使用できません。","msg.cameraDenied":"カメラへのアクセスが拒否されたか、利用できません。","gb.title":"成績表","gb.lead":"確定済みの成績をこの端末に保存します。各記録には誤答項目を含む生徒向けフィードバックメッセージがあり、PASMS 同期に対応しています。","gb.exportCsv":"成績表 CSV を書き出し","gb.copyAll":"すべてのメッセージをコピー"
  };
  T.lo = {
    "skip":"ຂ້າມໄປຫາເນື້ອຫາຫຼັກ","nav.home":"ໜ້າຫຼັກ","nav.assignment":"ວຽກມອບໝາຍ","nav.capture":"ຖ່າຍ","nav.review":"ກວດສອບ","nav.gradebook":"ປຶ້ມຄະແນນ",
    "hero.title.a":"ສະແກນ. ໃຫ້ຄະແນນ. ","hero.title.b":"ສຳເລັດ.",
    "hero.desc":"Skorz ຊ່ວຍໃຫ້ຄູສ້າງວຽກມອບໝາຍ, ຖ່າຍວຽກຂອງນັກຮຽນຈາກຮູບພາບຫຼືວິດີໂອ, ກວດສອບຄະແນນທຸກຂໍ້ກ່ອນບັນທຶກ, ແລະຊິງຄ໌ຜົນທີ່ຢືນຢັນແລ້ວໄປຫາ PASMS. ມັນເຮັດວຽກຮ່ວມກັບ Pedalion ໄດ້ ແລະຍັງສາມາດໃຊ້ງານແຍກຕ່າງຫາກໄດ້.",
    "hero.start":"ເລີ່ມໃຫ້ຄະແນນ","hero.capture":"ຖ່າຍວຽກນັກຮຽນ",
    "workflow":"ຂັ້ນຕອນການເຮັດວຽກ","step1.title":"ສ້າງ","step1.desc":"ສ້າງ ຫຼື ນຳເຂົ້າວຽກມອບໝາຍ ແລະຄີຄຳຕອບ.","step2.title":"ຖ່າຍ","step2.desc":"ອັບໂຫຼດຮູບພາບ, ວິດີໂອ ຫຼື ໃບຄຳຕອບວົງມົນ.","step3.title":"ຢືນຢັນ","step3.desc":"ກວດສອບທຸກຂໍ້ ແລ້ວບັນທຶກ ຫຼື ຊິງຄ໌.",
    "card.pasms.tag":"PASMS","card.pasms.title":"ຊິງຄ໌ຄະແນນທີ່ຢືນຢັນແລ້ວ","card.pasms.desc":"ເຊື່ອມຕໍ່ບັນຊີ PASMS ຈາກໜ້າກວດສອບ ເພື່ອສົ່ງຜົນທີ່ຢືນຢັນແລ້ວເຂົ້າສູ່ຂັ້ນຕອນວຽກຂອງໂຮງຮຽນ.","card.pasms.link":"ເປີດການກວດສອບ ແລະ ຊິງຄ໌",
    "card.pedalion.tag":"Pedalion","card.pedalion.title":"ນຳເຂົ້າຂໍ້ມູນໃບວຽກ","card.pedalion.desc":"ໂຫຼດລາຍລະອຽດໃບວຽກ Pedalion ເພື່ອຕື່ມຂໍ້ມູນວຽກມອບໝາຍລ່ວງໜ້າ ແລະໃຫ້ການໃຫ້ຄະແນນສອດຄ່ອງກັນ.","card.pedalion.link":"ນຳເຂົ້າໃບວຽກ",
    "card.local.tag":"ເກັບໃນເຄື່ອງກ່ອນ","card.local.title":"ເຮັດວຽກໂດຍບໍ່ຕິດຕາມ","card.local.desc":"ວຽກມອບໝາຍ ແລະ ວຽກທີ່ຖ່າຍໄວ້ຈະຖືກເກັບໄວ້ໃນອຸປະກອນນີ້. ລະບົບຈະໃຊ້ເຄືອຂ່າຍກໍຕໍ່ເມື່ອທ່ານເລືອກຊິງຄ໌ ຫຼື ໃຫ້ຄະແນນດ້ວຍ AI ເທົ່ານັ້ນ.","card.local.link":"ລາຍລະອຽດຄວາມເປັນສ່ວນຕົວ",
    "footer.privacy":"ຄວາມເປັນສ່ວນຕົວ ແລະ ຂໍ້ມູນໃນເຄື່ອງ","footer.terms":"ເງື່ອນໄຂ",
    "asst.badge":"ຂັ້ນຕອນ 1 ຈາກ 3","asst.title":"ສ້າງວຽກມອບໝາຍ","asst.lead":"ຕັ້ງຄ່າຄີຄຳຕອບ. Skorz ຈະໃຫ້ຄະແນນຕາມນີ້ເມື່ອທ່ານກວດສອບວຽກທີ່ຖ່າຍໄວ້.",
    "field.student":"ຊື່ນັກຮຽນ","field.assignment":"ຊື່ວຽກມອບໝາຍ","field.subject":"ວິຊາ","field.date":"ວັນທີ","field.gradeLevel":"ລະດັບຊັ້ນ / ຫ້ອງ","field.gradeSystem":"ລະບົບໃຫ້ຄະແນນ","field.totalPoints":"ຄະແນນເຕັມ","field.notes":"ໝາຍເຫດ (ບໍ່ບັງຄັບ)",
    "ph.student":"ເຊັ່ນ: ສົມຊາຍ","ph.assignment":"ເຊັ່ນ: ວຽກບ້ານຄະນິດສາດ 5","ph.subject":"ເຊັ່ນ: ຄະນິດສາດ","ph.gradeLevel":"ເຊັ່ນ: ປ.4 ຫຼື Apple","ph.notes":"ໝາຍເຫດສຳລັບວຽກນີ້",
    "ans.title":"ຄີຄຳຕອບ","ans.desc":"ປ້ອນຄຳຕອບທີ່ຖືກຕ້ອງສຳລັບແຕ່ລະຂໍ້. ໃຊ້ປ້າຍກຳກັບດຽວກັນກັບທີ່ທ່ານໝາຍໃນການຖ່າຍ (Q1, Q2, 1, 2…).","ans.add":"ເພີ່ມຂໍ້","ans.remove":"ລຶບ",
    "import.title":"ນຳເຂົ້າຈາກ Pedalion (ບໍ່ບັງຄັບ)","import.desc":"ໂຫຼດໄຟລ໌ JSON ໃບວຽກ Pedalion ເພື່ອຕື່ມລາຍລະອຽດວຽກມອບໝາຍລ່ວງໜ້າ. Skorz ຍັງໃຊ້ງານໄດ້ໂດຍບໍ່ມີ Pedalion.","import.worksheet":"ໄຟລ໌ JSON ໃບວຽກ","import.load":"ໂຫຼດໃບວຽກ","import.paste":"ຫຼື ວາງ JSON ໃບວຽກ",
    "save.draft":"ບັນທຶກຮ່າງ","save.next":"ບັນທຶກ ແລະ ໄປທີ່ການຖ່າຍ",
    "cap.badge":"ຂັ້ນຕອນ 2 ຈາກ 3","cap.title":"ຖ່າຍວຽກຂອງນັກຮຽນ","cap.lead":"ຖ່າຍຮູບ ຫຼື ວິດີໂອວຽກຂອງນັກຮຽນ ຫຼື ອັບໂຫຼດໄຟລ໌. ທ່ານສາມາດຖ່າຍໃໝ່ກ່ອນບັນທຶກໄດ້.",
    "cap.assignment":"ວຽກມອບໝາຍ","cap.upload":"ອັບໂຫຼດຮູບພາບ ຫຼື ວິດີໂອ","cap.useCamera":"ໃຊ້ກ້ອງ","cap.retake":"ຖ່າຍໃໝ່","cap.switch":"ສະຫຼັບກ້ອງ","cap.startRec":"ເລີ່ມບັນທຶກ","cap.stopRec":"ຢຸດບັນທຶກ","cap.save":"ບັນທຶກ ແລະ ໄປທີ່ການກວດສອບ",
    "rev.badge":"ຂັ້ນຕອນ 3 ຈາກ 3","rev.title":"ກວດສອບ ແລະ ຢືນຢັນ","rev.lead":"ກວດສອບຄຳຕອບທີ່ກວດພົບ, ປັບຄະແນນຖ້າຈຳເປັນ, ແລ້ວຢືນຢັນຄະແນນ.",
    "rev.loading":"ກຳລັງໂຫຼດການກວດສອບ…","rev.student":"ນັກຮຽນ","rev.assignment":"ວຽກມອບໝາຍ","rev.subject":"ວິຊາ","rev.gradeLevel":"ລະດັບຊັ້ນ","rev.date":"ວັນທີ","rev.noCapture":"ບໍ່ມີການຖ່າຍທີ່ໂຫຼດໄວ້.",
    "rev.confirmedScore":"ຄະແນນທີ່ຢືນຢັນ","rev.teacherName":"ຊື່ຄູ","rev.teacherComment":"ຄຳເຫັນຂອງຄູ","rev.aiGrade":"ໃຫ້ຄະແນນດ້ວຍ AI","rev.aiWriting":"AI ກວດການຂຽນ","rev.aiOpenMath":"AI ກວດຄະນິດສາດແບບເປີດ",
    "rev.exportEmail":"ສົ່ງອອກອີເມວ (ຕົວຢ່າງ)","rev.exportSms":"ສົ່ງອອກ SMS (ຕົວຢ່າງ)","rev.confirmSave":"ຢືນຢັນ ແລະ ບັນທຶກ","rev.copyMessage":"ສຳເນົາຂໍ້ຄວາມຫານັກຮຽນ","rev.downloadMessage":"ດາວໂຫຼດຂໍ້ຄວາມ","rev.emailDraft":"ຮ່າງອີເມວ",
    "priv.title":"ຄວາມເປັນສ່ວນຕົວ ແລະ ຂໍ້ມູນໃນເຄື່ອງ","priv.lead":"Skorz ຖືກອອກແບບມາເພື່ອເກັບວຽກຂອງນັກຮຽນໄວ້ໃນເຄື່ອງ ເວັ້ນແຕ່ທ່ານຈະເລືອກແບ່ງປັນ.",
    "priv.h1":"ເກັບໃນເຄື່ອງໂດຍຄ່າເລີ່ມຕົ້ນ","priv.p1":"ວຽກມອບໝາຍ, ການຖ່າຍ ແລະ ຮ່າງຈະຖືກເກັບໄວ້ໃນອຸປະກອນນີ້. Skorz ບໍ່ຈຳເປັນຕ້ອງມີບັນຊີເພື່ອໃຫ້ຄະແນນວຽກ.",
    "priv.h2":"ເມື່ອຂໍ້ມູນອອກຈາກອຸປະກອນຂອງທ່ານ","priv.p2":"ຂໍ້ມູນຈະຖືກສົ່ງກໍຕໍ່ເມື່ອທ່ານເລືອກການດຳເນີນການທີ່ຈຳເປັນ ເຊັ່ນ ການເຊື່ອມຕໍ່ການຊິງຄ໌ PASMS ຫຼື ການໃຊ້ຕົວເລືອກໃຫ້ຄະແນນດ້ວຍ AI.",
    "priv.h3":"ການຄວບຄຸມຂອງທ່ານ","priv.p3":"ທ່ານສາມາດກວດສອບຄະແນນທຸກຂໍ້ກ່ອນບັນທຶກ. ທ່ານເປັນຜູ້ຕັດສິນໃຈວ່າຈະເກັບ, ສົ່ງອອກ ຫຼື ຊິງຄ໌ຫຍັງແດ່.",
    "terms.title":"ເງື່ອນໄຂ","terms.lead":"ເງື່ອນໄຂງ່າຍໆສຳລັບການໃຊ້ງານ Skorz.",
    "terms.h1":"ຄວາມຮັບຜິດຊອບຂອງຄູ","terms.p1":"Skorz ເປັນເຄື່ອງມືຊ່ວຍໃຫ້ຄະແນນ. ຄູຄວນກວດສອບຜົນລັບກ່ອນຢືນຢັນ ແລະ ບັນທຶກຄະແນນ.",
    "terms.h2":"ການຈັດເກັບໃນເຄື່ອງ","terms.p2":"ທ່ານມີຄວາມຮັບຜິດຊອບໃນການຈັດການໄຟລ໌ ແລະ ຂໍ້ມູນທີ່ເກັບໄວ້ໃນອຸປະກອນຂອງທ່ານ.",
    "terms.h3":"ຄວາມພ້ອມໃຊ້ງານ","terms.p3":"Skorz ໃຫ້ບໍລິການຕາມສະພາບທີ່ເປັນຢູ່ ແລະ ຄຸນສົມບັດອາດມີການປ່ຽນແປງໄດ້ຕາມເວລາ.",
    "mode.light":"ແຈ້ງ","mode.dark":"ມືດ","logout":"ອອກຈາກລະບົບ","loggedOut":"ອອກຈາກລະບົບໃນອຸປະກອນນີ້ແລ້ວ.","btn.cancel":"ຍົກເລີກ","btn.back":"ກັບຄືນ","lang.label":"ພາສາ","theme.label":"ຮູບແບບສີ",
    "msg.selectAssignment":"ກະລຸນາເລືອກວຽກມອບໝາຍ.","msg.captureFirst":"ກະລຸນາຖ່າຍ ຫຼື ອັບໂຫຼດໄຟລ໌ກ່ອນ.","msg.saved":"ບັນທຶກແລ້ວ. ກຳລັງເປີດໜ້າກວດສອບ…","msg.noAssignment":"ບໍ່ພົບວຽກມອບໝາຍ ຫຼື ສື່. ກະລຸນາເລີ່ມຈາກການຖ່າຍ.","msg.loadFail":"ບໍ່ສາມາດໂຫຼດຂໍ້ມູນກວດສອບໄດ້.","msg.confirmed":"ຢືນຢັນ ແລະ ບັນທຶກຄະແນນແລ້ວ.","msg.needCamera":"ບໍ່ສາມາດໃຊ້ກ້ອງໃນບຣາວເຊີນີ້ໄດ້.","msg.cameraDenied":"ການເຂົ້າເຖິງກ້ອງຖືກປະຕິເສດ ຫຼື ບໍ່ພ້ອມໃຊ້ງານ.","gb.title":"ປຶ້ມຄະແນນ","gb.lead":"ຄະແນນທີ່ຢືນຢັນແລ້ວຖືກບັນທຶກໄວ້ໃນອຸປະກອນນີ້. ແຕ່ລະລາຍການມີຂໍ້ຄວາມຕອບກັບນັກຮຽນພ້ອມລາຍການທີ່ຜິດ ພ້ອມສຳລັບການຊິງຄ໌ PASMS.","gb.exportCsv":"ສົ່ງອອກ CSV ປຶ້ມຄະແນນ","gb.copyAll":"ສຳເນົາຂໍ້ຄວາມທັງໝົດ"
  };

  function getDict(lang) { return T[lang] || T.en; }
  function t(lang, key) { const d = getDict(lang); return (d && d[key]) || T.en[key] || null; }

  function apply(lang) {
    const dict = getDict(lang);
    document.documentElement.lang = lang || 'en';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      if (el.closest('[data-i18n-skip]')) return;
      const key = el.getAttribute('data-i18n');
      const val = t(lang, key);
      if (val == null) return;
      if (el.hasAttribute('data-i18n-attr')) {
        el.setAttribute(el.getAttribute('data-i18n-attr'), val);
      } else {
        el.textContent = val;
      }
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const val = t(lang, el.getAttribute('data-i18n-placeholder'));
      if (val != null) el.setAttribute('placeholder', val);
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const val = t(lang, el.getAttribute('data-i18n-title'));
      if (val != null) el.setAttribute('title', val);
    });
    document.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
      const val = t(lang, el.getAttribute('data-i18n-aria-label'));
      if (val != null) el.setAttribute('aria-label', val);
    });
    // update document title lightly
    const titles = { en: 'Skorz — Scan. Grade. Done.', my: 'Skorz — စကင်ဖတ်။ အမှတ်ပေး။ ပြီးပါပြီ။', zh:'Skorz — 扫描。评分。完成。', vi:'Skorz — Quét. Chấm điểm. Xong.', th:'Skorz — สแกน ให้คะแนน เสร็จสิ้น', km:'Skorz — ស្កេន។ ដាក់ពិន្ទុ។ រួចរាល់។', id:'Skorz — Pindai. Nilai. Selesai.', ja:'Skorz — スキャン。採点。完了。', lo:'Skorz — ສະແກນ. ໃຫ້ຄະແນນ. ສຳເລັດ.' };
    if (titles[lang]) document.title = titles[lang];
  }

  window.SkorzI18n = { apply, t, dict: getDict };
  window.tSkorz = function(key, fallback) { return t(document.documentElement.lang || 'en', key) || fallback || key; };
})();
