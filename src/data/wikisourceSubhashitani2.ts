import { DomainId, Subhashita } from '../types';
import { estimateMeterFromIast, iastToDevanagari } from '../utils/transliterate';

interface RawEntry {
  ref?: string;
  iast: string;
  domain: DomainId;
  tags: string[];
  author?: string;
}

/**
 * Distinct verses from SUBHĀṢITĀNI (सुभाषितानि), Sanskrit Wikisource dump (Nov 16, 2026, CC BY-SA 4.0).
 * Consecutive exact duplicate lines in the source dump have been deduplicated for cleaner indexing.
 */
const RAW_ENTRIES: RawEntry[] = [
  {
    ref: 'Intro',
    domain: 'vidya',
    tags: ['subhashita', 'grapes', 'sugar', 'nectar', 'poetry'],
    iast: 'drākṣā mlānamukhī jātā śarkarā na ca paṇḍitā |\nsubhāśita rasaṃ dṛṣṭvā sudhā bhītā divaṃgatā ||',
  },
  {
    ref: '1',
    domain: 'dharma',
    tags: ['mother', 'father', 'parents', 'pilgrimage', 'duty'],
    iast: 'sarvatīrthamayī mātā sarvadevamaya: pitā |\nmātaraṃ pitaraṃ tas‍māt‌ sarvayat‍nena pūjayet‌ ||',
  },
  {
    ref: '2',
    domain: 'vidya',
    tags: ['education', 'parents', 'swan', 'crane', 'assembly'],
    iast: 'mātā śatruḥ pitā vairī yena bālo na pāṭhita: |\nna śobhate sabhāmadh‍ye haṃsamadh‍ye bako yathā ||',
  },
  {
    ref: '3',
    domain: 'vairagya',
    tags: ['greed', 'anger', 'poverty', 'knowledge', 'happiness'],
    iast: 'nās‍ti lobhasamo v‍yādhi: nās‍ti krodhasamo ripu:\nnās‍ti dāridrayavad‌ du:khaṃ nās‍ti jñānāt‍paraṃ sukham‌.',
  },
  {
    ref: '4',
    domain: 'hasya',
    tags: ['riddle', 'prahelika', 'buttermilk', 'vishnu', 'wit'],
    iast: 'bhojanāṃte ca kiṃ peyam‌|\njayaṃta: kas‍ya vai suta:|\nkathaṃ viṣ‍ṇupadaṃ prok‍tam‌|\ntakraṃ śakras‍ya durlabham‌|',
  },
  {
    ref: '5',
    domain: 'hasya',
    tags: ['riddle', 'prahelika', 'musk', 'lion', 'deer', 'wit'],
    iast: 'kas‍tūrī jāyate kas‍māt‌|\nko han‍ti karīṇāṃ śatam‌|\nkiṃ kuryāt‌ kātaro yuddhe|\nmṛgāt‌ siṃha: palāyate|',
  },
  {
    ref: '6',
    domain: 'hasya',
    tags: ['wordplay', 'krishna', 'drona', 'kauravas', 'wit'],
    iast: 'keśavaṃ patitaṃ dṛṣ‍ṭvā‌ droṇo harṣaṃ upāgata:|\nkauravā: rūdan‍ti hā hā keśava keśava|',
  },
  {
    ref: '7',
    domain: 'hasya',
    tags: ['grammar', 'samasa', 'compounds', 'wit', 'wordplay'],
    iast: 'dvan‍dvoham dvigurapicāham‌|\nmadgehe nit‍ya av‍yayībhāva:|\ntat‍puruṣa karmadhāraya|\nyenāham‌ s‍yām bahuvrīhī|',
  },
  {
    ref: '9',
    domain: 'vidya',
    tags: ['kalidasa', 'poets', 'ring finger', 'excellence'],
    iast: 'purā kavināṃ gaṇanāprasaṃge kaniṣ‍ṭhikādhiṣ‍ṭhitakālidāsa: |\nadyāpi tat‍tul‍yakaverabhāvāt‌ anāmikā sārthavatī babhūva |',
  },
  {
    ref: '10',
    domain: 'dharma',
    tags: ['truth', 'speech', 'kindness', 'ethics', 'dharma'],
    iast: 'satyaṃ brūyāt priyaṃ brūyāt na brūyāt satyamapriyaṃ |\npriyaṃ ca nānṛtaṃ brūyāt eṣa dharmassanātanaḥ ||',
  },
  {
    ref: '11',
    domain: 'niti',
    tags: ['charity', 'purity', 'respect', 'knowledge', 'simplicity'],
    iast: 'dānena pāṇirnatu kaṃkaṇena |\nsnānena śuddhirnatu candanena |\nmānena tṛptirnatu bhojanena |\njñānena yuktirnatu maṃḍanena ||',
  },
  {
    ref: '12',
    domain: 'maitri',
    tags: ['subhashita', 'satsanga', 'good company', 'nectar', 'samsara'],
    iast: 'saṃsāraviṣavṛkṣasya dve phale hyamṛtopame‌ |\nsubhāṣitarasāsvāda: saṃgati: sujanai: saha‌ ||',
  },
  {
    ref: '13',
    domain: 'vidya',
    tags: ['rama', 'ravana', 'sky', 'ocean', 'incomparable'],
    iast: 'gaganam gaganākāraṃ sāgaraḥ sāgaropamaḥ|\nrāmarāvaṇayoryuddhamaṃ rāmarāvaṇayoriva||',
  },
  {
    ref: '14',
    domain: 'dharma',
    author: 'Bhartrihari (Niti Shataka)',
    tags: ['courage', 'justice', 'integrity', 'steadfast'],
    iast: 'nindantu nītinipuṇāḥ yadi vā stuvantu\nlakṣmīḥ samāviśatu gacchatu vā yatheṣṭam|\nadyaiva vā maraṇamastu yugāntare vā\nnyāyyātpathaḥ pravicalanti padaṃ na dhīrāḥ||',
  },
  {
    ref: '15',
    domain: 'dharma',
    tags: ['motherland', 'mother', 'lanka', 'ramayana', 'devotion'],
    iast: 'api svarṇamayī laṅkā na me lakṣmaṇa rocate|\njananī janmabhūmiśca svargādapi garīyasī||',
  },
  {
    ref: '16',
    domain: 'dharma',
    tags: ['truth', 'knowledge', 'compassion', 'peace', 'forgiveness'],
    iast: 'satyaṃ mātā pitā jñānaṃ dharmò bhrātā dayā sakhā |\nśāṃti: patnī kṣamā putra ṣaḍètè mama bāṃdhavā:||',
  },
  {
    ref: '18',
    domain: 'durjana',
    tags: ['miser', 'greed', 'ant', 'bee', 'wealth'],
    iast: 'pipīlikārjitaṃ dhānyam makṣikā saṃcitaṃ madhu|\nlubdhena saṃcitaṃ dravyam samūlaṃ hi vinaśyati||',
  },
  {
    ref: '19',
    domain: 'vidya',
    tags: ['food', 'charity', 'knowledge', 'education'],
    iast: 'annadānaṃ paraṃ dānaṃ vidyādanamataḥ param|\nannena kṣaṇikā tṛptiḥ yāvajjīvaṃ ca vidyayā||',
  },
  {
    ref: '20',
    domain: 'rajaniti',
    tags: ['effort', 'ant', 'garuda', 'persistence', 'progress'],
    iast: "gacchatpipīlikā yāti yojanānāṃ śatānyapi|\nagacchan vainateyo'pi padamekaṃ na gacchati||",
  },
  {
    ref: '21',
    domain: 'hasya',
    tags: ['doctor', 'satire', 'pyre', 'humor', 'wit'],
    iast: 'citā prajvalitāṃ draṣṭvā vaidyo vismayāgataḥ|\nnāhaṃ gato na me bhrātā kasyedaṃ hastalāghavam||',
  },
  {
    ref: '22',
    domain: 'rajaniti',
    tags: ['effort', 'destiny', 'fortune', 'action'],
    iast: 'kākatālīyavat prāptaṃ dṛṣṭvāpi nidhimagrataḥ|\nna svayaṃ daivamādatte puruṣārthamapekṣate||',
  },
  {
    ref: '23',
    domain: 'maitri',
    tags: ['affection', 'friendship', 'kindness', 'speech'],
    iast: 'mukhaṃ prasannaṃ vimalā ca dṛṣṭiḥ kathānurāgo madhurā ca vāṇī|\nsnehodhikaḥ sabhramadarśanañca sadānuraktasya janasya lakṣma||',
  },
  {
    ref: '24',
    domain: 'vidya',
    tags: ['guru', 'service', 'calf', 'cow', 'learning'],
    iast: 'yathā dhenusahasreṣu vatso gacchati mātaram|\ntathā gurugatā vidyā śuśrūṣayādhigacchati||',
  },
  {
    ref: '25',
    domain: 'maitri',
    tags: ['insult', 'restraint', 'forbearance', 'wit'],
    iast: "dadatu dadatu gālīṃ gālivanto bhavantaḥ, vayamiha tadabhāvād gālidāne'pyaśaktāḥ|\njagati viditametad dīyate vidyamānaṃ nahi śaśakaviṣāṇaṃ ko'pi kasmai dadāti||",
  },
  {
    ref: '26',
    domain: 'dharma',
    tags: ['speech', 'truth', 'austerity', 'study', 'gita'],
    iast: 'anudvegakaraṃ vākyaṃ satyaṃ priyahitaṃ ca yat|\nsvādhyāyābhyasanaṃ caiva vāṅmayaṃ tapa ucyate||',
  },
  {
    domain: 'maitri',
    tags: ['kinship', 'generosity', 'unity', 'earth'],
    iast: 'ayam nijaḥ parò vèti gaṇanā laghucètasām|\nudāracaritānām tu vasudhaiva kuṭumbakam||',
  },
  {
    domain: 'rajaniti',
    tags: ['effort', 'lion', 'deer', 'action'],
    iast: 'udhyanamainèva sidhyanti karyāṇi na manorathai:|\nna hi suptasya siṃhasya praviśanti mukhè mṛgāḥ||',
  },
  {
    domain: 'kala',
    tags: ['time', 'urgency', 'tomorrow', 'prudence'],
    iast: 'na kaścidapi jānāti kiṃ kasya śvo bhaviṣyati|\nataḥ śvaḥ karaṇīyāni kuryādadhyaiva buddhimān||',
  },
  {
    domain: 'dharma',
    tags: ['compassion', 'truth', 'service', 'kali yuga'],
    iast: 'sadayaṃ hṛdayaṃ yasya bhāṣitaṃ satyabhūṣitam|\nkāyaḥ parahitè yasya kalistasya karoti kim||',
  },
  {
    domain: 'vidya',
    tags: ['learning', 'teacher', 'peers', 'time', 'intellect'],
    iast: 'acāryāt pādamādattè pādaṃ śiṣyaḥ svamèdhayā|\npādaṃ sabrahmacāribhyaḥ pādaṃ kālakramèṇaca||',
  },
  {
    domain: 'niti',
    tags: ['mantra', 'medicine', 'leadership', 'potential'],
    iast: 'amaṃtramakṣaraṃ nāsti nāsti mūlamanauṣadham |\nayogyaḥ puruṣo nāsti yojakastatra durlabha:||',
  },
  {
    domain: 'kala',
    tags: ['timing', 'speech', 'prudence', 'wisdom'],
    iast: 'asamayakathitaṃ parameśvarasyanītivākyamapi vṛthābhavate|\nkālānusṛtyaṃ mūrkhasya saṃbhāṣanamapi sammāna prāpyate||',
  },
  {
    domain: 'dharma',
    tags: ['devotion', 'ocean', 'rain', 'unity', 'prayer'],
    iast: 'ākāśāt patitaṃ tòyaṃ yathā gacchati sāgaram |\nsarvadèvanamaskāraḥ kèśavaṃ pratigacchati ||',
  },
  {
    domain: 'vidya',
    tags: ['knowledge', 'humility', 'wealth', 'dharma', 'happiness'],
    iast: 'vidyā dadāti vinayaṃ vinayādyāti pātratām |\npātratvāddhanamāpnòti dhanāt dharmaṃ tatassukham ||',
  },
  {
    domain: 'maitri',
    tags: ['kindness', 'speech', 'gentle words', 'compassion'],
    iast: 'priyavākyapradānèna sarvè tuṣyanti jantavaḥ |\ntasmāttadèva vaktavyaṃ vacanè kā daridratā ||',
  },
  {
    domain: 'vidya',
    tags: ['scholar', 'king', 'respect', 'learning'],
    iast: 'svagṛhè pūjyatè mūrkhaḥ svagrāmè pūjyatè prabhuḥ |\nsvarāṣṭrè pūjyatè rājā vidvān sarvatra pūjyatè ||',
  },
  {
    domain: 'niti',
    tags: ['knowledge', 'intellect', 'dharma', 'character', 'wealth'],
    iast: 'vidèśèṣu dhanaṃ vidyā vyasanèṣu dhanaṃ matiḥ |\nparalòkè dhanaṃ dharmaḥ śīlaṃ sarvatra vai dhanam ||',
  },
  {
    domain: 'vairagya',
    tags: ['knowledge', 'truth', 'attachment', 'renunciation'],
    iast: 'nāsti vidyāsamaṃ cakṣurnāsti satyasamaṃ tapaḥ |\nnāsti rāgasamaṃ duḥkhaṃ nāsti tyāgasamaṃ sukham ||',
  },
  {
    domain: 'vidya',
    tags: ['time', 'discipline', 'learning', 'wealth'],
    iast: 'kṣaṇaśaḥ kaṇaśaścaiva vidyāmarthaṃ ca sādhayèt |\nkṣaṇatyāgè kutò vidyā ? kaṇatyāgè kutò dhanam ||',
  },
  {
    domain: 'vairagya',
    tags: ['knowledge', 'liberation', 'purity', 'wisdom'],
    iast: 'jñānèna pāṇirnatu kaṅkaṇèna snānèna śuddhirnatu candanèna |\nmānèna tṛptirnatu bhòjanèna jñānèna muktirnatu muṇḍanèna ||',
  },
  {
    domain: 'hasya',
    tags: ['doctor', 'satire', 'yama', 'humor', 'epigram'],
    iast: 'vaidyarāja namastubhyaṃ yamarāja sahodara:|\nyama: harati prāṇaṃ vaidya: prāṇaṃ dhanaṃ ca||',
  },
  {
    domain: 'kala',
    tags: ['mindfulness', 'present', 'grief', 'time'],
    iast: 'gate śoko na kartavyo bhaviṣyaṃ naiva ciṃtayet|\nvartamānena kālena vartayaṃti vicakṣaṇāḥ||',
  },
  {
    domain: 'dharma',
    tags: ['karma', 'responsibility', 'virtue', 'merit'],
    iast: 'kartā kārayitā caiva| prerakaścānumodakaḥ||\nsukṛte duḥśkṛte caiva| catvāraḥ samabhāginaḥ||',
  },
  {
    domain: 'vidya',
    tags: ['sanskrit', 'valmiki', 'vyasa', 'kalidasa', 'language'],
    iast: 'yāvadasti trayīloke caturmakha mukhodbhavā|\nyāvadvā rāmacaritaṃ vālmīkikavicitritam||\nkṣarantyamṛtadhārā vā yāvad vyāsasya sūktayaḥ|\nvāgdevyā varaputrasya kālidāsasya vāgiraḥ||\ntāvadeṣā devabhāṣā devī sthāsyasi bhūtale|\nyāvacca vaṃśostyāryāṇāṃ tāvadeṣā dhruvaṃ dhruvā||',
  },
  {
    domain: 'vairagya',
    tags: ['equanimity', 'anger', 'pride', 'scholar'],
    iast: 'krodho harṣasca darpasca hrīstaṃbho mānyamānitā:|\nyamarthānnāpakarṣaṃti sa vai paṇḍita ucyate||',
  },
  {
    domain: 'vairagya',
    tags: ['self-knowledge', 'scripture', 'atman', 'wisdom'],
    iast: 'nānā śāstraṃ paṭhenloke nānā daivatpujinam|\nātmajñāna vinā pārtha sarva karma nirarthakam||',
  },
  {
    domain: 'vairagya',
    tags: ['devotion', 'om', 'brahman', 'formless'],
    iast: 'parātmānamekaṃ jagatbījamādhyaṃ nirīhaṃ nirākāramo~kāravedyaṃ|\nyato jāyate pālyate yena viśvaṃ namīśaṃ bhaje līyate yatra viśvaṃ||',
  },
  {
    domain: 'vairagya',
    tags: ['devotion', 'trimurti', 'transcendent', 'prayer'],
    iast: 'na bhumirna cāpo na vāhiṇīrna vāyu: na cākāśamāste na nindrā na tandrā:|\nna śītaṃ nacoṣṇaṃ na deśo na bheṣo: na yasyāsti murti: trimurtiṃ tamīḍe||',
  },
  {
    domain: 'vairagya',
    tags: ['devotion', 'hymn', 'yoga', 'bliss'],
    iast: 'namaste namaste vibhoviśvamurte namaste namaste saccidānaṃdakīrte|\nnamaste namaste tapoyogagamya namaste namaste śrutījñānavaṃdya||',
  },
  {
    ref: '65',
    domain: 'rajaniti',
    tags: ['sunstone', 'dignity', 'self-respect', 'valor'],
    iast: "yadacetano'pi pādaiḥ spṛṣṭaḥ prajvalati saviturinakāntaḥ |\ntat tejasvī puruṣaḥ parakṛtanikṛtiṃ kathaṃ sahate ||",
  },
  {
    ref: '66',
    domain: 'rajaniti',
    tags: ['leadership', 'king', 'generosity', 'friends', 'fame'],
    iast: "ājñā kīrtiḥ pālanaṃ brāhmaṇānāṃ dānaṃ bhogo mitrasaṃrakṣaṇaṃ ca |\nyeṣāmete ṣaḍ guṇā na pravṛttāḥ ko'rthas teṣāṃ pārthivopāśrayeṇa ||",
  },
  {
    ref: '67',
    domain: 'durjana',
    tags: ['elephant', 'lotus', 'diamond', 'ocean', 'wicked'],
    iast: 'vyālaṃ bālamṛṇālatantubhirasau rodhduṃ samujjṛmbhatè\nbhettuṃ vajramaṇīñ śirīṣakusumaprāntena saṃnahyatè |\nmādhuryaṃ madhubindunā racayituṃ kṣārāmbudherīhate\nnetuṃ vāñchati yaḥ satāṃ pathi khalān sūktaiḥ sudhāsyandibhiḥ ||',
  },
  {
    ref: '68',
    domain: 'niti',
    tags: ['silence', 'ignorance', 'ornament', 'assembly'],
    iast: 'svayattamekāntahitaṃ vidhātrā vinirmitaṃ chādamanajñatāyāḥ |\nviśeṣataḥ sarvavidāṃ samāje vibhūṣaṇaṃ maunamapaṇḍitānām ||',
  },
  {
    ref: '69',
    domain: 'durjana',
    tags: ['arrogance', 'wealth', 'wicked', 'society'],
    iast: "udbhāsitākhilakhalasya viśṛṅkhalasya\nprāgjātavismṛtanijādhamakarmavṛtteḥ |\ndaivādavāptavibhavasya guṇadviṣo'sy\nnīcasya gocaragataiḥ sukhamāsyatè kaiḥ ||",
  },
  {
    ref: '70',
    domain: 'vidya',
    tags: ['knowledge', 'beauty', 'wealth', 'guru', 'education'],
    iast: 'vidyā nāma narasya rūpamadhikaṃ pracchannaguptaṃ dhanaṃ\nvidyā bhogakarī yaśaḥ sukhakarī vidyā gurūṇāṃ guruḥ |\nvidyā bandhujano videśagamane vidyā praṃ devatā\nvidyā rājāsu pūjyate na hi dhanaṃ vidyāvihīnaḥ paśuḥ ||',
  },
  {
    ref: '71',
    domain: 'niti',
    tags: ['conduct', 'compassion', 'courage', 'patience', 'society'],
    iast: 'dākṣiṇyaṃ svajane dayā parajane śāṭhyaṃ jane durjane\nprītiḥ sādhujane smayaḥ khalajane vidvajjane ārjavam |\nśauryaṃ śatrujane kṣamā gurujane nārījane dhūrtatā\nye caivaṃ puruṣāḥ kalāsu kuśalās teṣveva lokasthitiḥ ||',
  },
  {
    ref: 'Śl. 1',
    domain: 'vairagya',
    tags: ['shiva', 'moon', 'knowledge', 'lamp', 'yoga'],
    iast: 'cūḍòttaṃsitcārucandrakalikācañcacchikhābhāsvarò\nlīlādagdhavilòlakāmaśalabhaḥ śrèyòdaśāgrè sphuran |\nantaḥsphūrjadpāramòhatimiraprāgmāramucchèdayaṃś\ncètaḥ sadmani yògināṃ vijayatè jnāpradīpò haraḥ ||',
  },
  {
    ref: 'Śl. 2',
    domain: 'vairagya',
    tags: ['desire', 'illusion', 'craving', 'dog', 'detachment'],
    iast: 'kṛśaḥ kāṇaḥ khañjaḥ śravaṇarahitaḥ pukchavikalò\nvrṇī pūyaklinnaḥ kṛmikulaśatairāvṛtatanuḥ |\nkṣudhākṣāmò jīrṇaḥ piṭharakakapālārpitagalaḥ\nśunīmanvèti śvā hatamapi ca hantyèva madanaḥ ||',
  },
  {
    ref: 'Śl. 3',
    domain: 'dharma',
    tags: ['ahimsa', 'truth', 'compassion', 'humility', 'path'],
    iast: 'prāṇādhātān nivṛttiḥ paradhanaharaṇè saṃyamaḥ styavākyaṃ\nkālè śaktyā pradānaṃ yuvatijanakathamūkabhāvaḥ parèṣām |\ntṛṣṇasròtòvibhaṃgò guruṣu ca vinayaḥ srarvabhūtānukampā\nsāmānyaḥ srarvaśāstrèṣvanupahatavidhiḥ śrèyasāmèṣa panthāḥ ||',
  },
  {
    ref: 'Śl. 4',
    domain: 'durjana',
    tags: ['envy', 'arrogance', 'ignorance', 'subhashita'],
    iast: 'bòdvārò matsaragrastāḥ prabhavaḥ smayadūṣitāḥ |\nabòdhòpahatāś cānyè jīrṇamaṅgè subhāṣitama||',
  },
  {
    ref: 'Śl. 5',
    domain: 'vidya',
    tags: ['humility', 'pride', 'elephant', 'scholars', 'wisdom'],
    iast: 'yadā kiṃcijnòhaṃ gaja iva madāndhaḥ samabhavaṃ\ntadā sarvagnòsmītyabhavadavaliptaṃ mama manaḥ |\nyadā kiṃcit kiṃcid budhajanasakāśādavagataṃ\ntadā mūrkhòsmīti jvara iva madò mè vyapagataḥ||',
  },
  {
    ref: 'Śl. 6',
    domain: 'vairagya',
    tags: ['discernment', 'brahman', 'non-duality', 'vision'],
    iast: 'yadāsīdajñānaṃ smaratimirasaṃskārajanitaṃ\ntadā dṣṭaṃ nārīmayamidamaśèṣaṃ jagadapi |\nidānīmasmākaṃ paṭutaravivèkāñjanajuṣāṃ\nsabhībhūtā dṣṭis tribhuvanamapi brahma tanutè ||',
  },
  {
    ref: 'Śl. 7',
    domain: 'vairagya',
    tags: ['impermanence', 'wealth', 'pearls', 'karma'],
    iast: 'śubhraṃ sadma savibhramā yuvatayaḥ śvètātapatròjjvalā\nlakṣmīrityanubhūyatè sthiramiva sphītè śubhè karmaṇi |\nvicchinnè nitarāmanaṅgakalahatrīṭattantukaṃ\nmuttājālamiva prayāti jhaṭiti bhraśyadśò dśytām ||',
  },
  {
    ref: 'Śl. 8',
    domain: 'durjana',
    tags: ['half-learned', 'arrogance', 'brahma', 'folly'],
    iast: 'ajñaḥ sukhamārādhyaḥ sukhataramārādhyatè viśèṣajñaḥ |\njñānalavadurvidagdhaṃ brahmāpi naraṃ na rañjayati ||',
  },
  {
    ref: 'Śl. 9',
    domain: 'hasya',
    tags: ['stubborn fool', 'ocean', 'serpent', 'hyperbole', 'wit'],
    iast: 'prasahya maṇimudvarèn makaravakradaṃṣṭrāṅkurāt\nsamudramapi saṃtarèt pracaladūrmimālākulam|\nbhujaṃgamapi kòpitaṃ śirasi puṣpavada dhārayèn\nna tu pratiniviṣṭamūrkhajanacitamārādhayèt ||',
  },
  {
    ref: 'Śl. 10',
    domain: 'niti',
    tags: ['moon', 'lotus', 'learning', 'virtue', 'grief'],
    iast: 'śaśī divasadhūsarò galitayauvanā kāminī\nsarò vigatavārijaṃṃ mukhamanakṣaraṃ svākṟutèḥ |\nprabhurdhanaparāyaṇaḥ satatadurgataḥ sajjnò\nnṟupāṅgaṇagataḥ khalò manasi sapta śalyāni mè ||',
  },
  {
    ref: '58',
    domain: 'rajaniti',
    tags: ['king', 'citizens', 'earth', 'wish-fulfilling', 'governance'],
    iast: 'rājan dudhukṣasi yadi kṣitidhènumènāṃ tènādya vatsamiv lòkamimaṃ puṣāṇ |\ntasmiṃś c samyaganiśaṃ paripòṣyamāṇè nānāphalaiḥ phalati kalplatèva bhūmiḥ ||',
  },
  {
    ref: '59',
    domain: 'rajaniti',
    tags: ['politics', 'statecraft', 'paradox', 'governance'],
    iast: 'styānṛtā ca paruṣā priyavādinī ca hiṃsrā dayālurapi cārthaparā vadānyā |\nnityavyayā pracuranityadhanāgamā ca vārāṅgnèva nṛpanītiranèkarupā ||',
  },
  {
    ref: '60',
    domain: 'rajaniti',
    tags: ['anger', 'fire', 'king', 'caution'],
    iast: 'na kaścic caṇḍakòpānāmātmīyò nāma bhūbhujāma|\nhòtāramapi juhvantaṃ spṛṣṭò dahati pāvakaḥ ||',
  },
  {
    ref: '61',
    domain: 'durjana',
    tags: ['cruelty', 'wicked', 'greed', 'nature'],
    iast: 'akaruṇatvamkārṇvigrahaḥ paradhanāpahṛtiḥ parayòṣitaḥ\nsvajanabandhujanèṣvasahiṣṇutā prakṛtisidvmidaṃ hi durātmanām ||',
  },
  {
    ref: '62',
    domain: 'maitri',
    tags: ['friendship', 'shadow', 'morning', 'afternoon', 'noble', 'wicked'],
    iast: 'ārambhagurvī kṣayiṇī krmèṇ ladhvī purā vṛdvimatī ca paścāt |\ndinasy pūrvārdhaparārdhabhinnā chāyèva maitrī khalasajjanānām ||',
  },
  {
    ref: '63',
    domain: 'prakriti',
    tags: ['humility', 'clouds', 'trees', 'prosperity', 'service'],
    iast: 'bhavanti namrās taravaḥ phalòdgamairnavāmbubhirbhūrivilambinò dhanāḥ |\nanudvatāḥ satpuruṣāḥ samṛddhibhiḥ svabhāv evaiṣa paròpakāriṇām ||',
  },
  {
    ref: '64',
    domain: 'prakriti',
    tags: ['sun', 'moon', 'clouds', 'lotus', 'service'],
    iast: "padmākaraṃ dinakarò vikacaṃ karòti\ncandrò vikāśayati kairavacakravālam |\nnābhyarthitò jaladharò'pi jalaṃ dadāti\nsantaḥ svayaṃ parāhitèṣu kṛtābhiyògāḥ ||",
  },
];

export const WIKISOURCE_SUBHASHITANI_2: Subhashita[] = RAW_ENTRIES.map((entry, idx) => {
  const numStr = String(idx + 1).padStart(3, '0');
  const displayIast = entry.iast.replace(/[\u200c\u200d\ufeff]/g, '').trim();
  const refNote = entry.ref ? ` (source §${entry.ref})` : '';
  return {
    id: `sbw-${numStr}`,
    accession: `SBW.${numStr}`,
    verseNumber: idx + 1,
    collection: 'wikisource',
    devanagari: iastToDevanagari(displayIast),
    iast: displayIast,
    domain: entry.domain,
    source: 'Subhāṣitāni (Sanskrit Wikisource)',
    author: entry.author ?? 'Sanskrit Wikisource (CC BY-SA 4.0)',
    meter: estimateMeterFromIast(displayIast),
    anvaya: '',
    translation: '',
    note: `From Subhāṣitāni (सुभाषितानि)${refNote}, Sanskrit Wikisource compilation (Nov 16, 2026 dump, CC BY-SA 4.0). Devanagari converted from the source IAST text.`,
    words: [],
    tags: entry.tags,
    referenceUrl: 'https://sa.wikisource.org/',
  };
});
