import { useState, useEffect } from 'react';
import bridge from '@vkontakte/vk-bridge';
import { ConfigProvider, AppRoot, SplitLayout, SplitCol, View, Panel, PanelHeader, Button, Div, Text, Card } from '@vkontakte/vkui';
import '@vkontakte/vkui/dist/vkui.css';

const NAMES_M = ['Александр', 'Михаил', 'Дмитрий', 'Артём', 'Максим', 'Иван', 'Кирилл', 'Андрей', 'Сергей', 'Владимир', 'Павел', 'Никита', 'Евгений'];
const NAMES_F = ['Анна', 'Мария', 'Елена', 'Ольга', 'Наталья', 'Татьяна', 'Екатерина', 'Ирина', 'Виктория', 'Алина', 'Ксения', 'Полина'];

const QUESTIONS = [
  { q: 'Пол человека?', type: 'radio', opts: ['Мужской', 'Женский'] },
  { q: 'Примерный возраст?', type: 'radio', opts: ['До 20', '20-35', '35-50', '50+'] },
  { q: 'Как часто общаетесь?', type: 'radio', opts: ['Каждый день', 'Раз в неделю', 'Редко', 'Редко но помню'] },
  { q: 'Ваши отношения?', type: 'radio', opts: ['Друг', 'Коллега', 'Семья', 'Знакомый'] },
  { q: 'Первая ассоциация?', type: 'radio', opts: ['Смех', 'Работа', 'Путешествия', 'Еда'] },
];

function score(name: string, answers: number[]): number {
  let s = 0;
  for (let i = 0; i < answers.length; i++) s += (name.charCodeAt(i % name.length) + i * 3 + answers[i] * 7) % 11;
  return s;
}

function App() {
  const [view, setView] = useState<'home' | 'q' | 'result'>('home');
  const [q, setQ] = useState(0);
  const [ans, setAns] = useState<number[]>([]);
  const [resName, setResName] = useState('');
  const [scheme, setScheme] = useState<'light'|'dark'>('dark');

  useEffect(() => {
    bridge.send('VKWebAppInit');
    bridge.subscribe((e) => { if (e.detail.type === 'VKWebAppUpdateConfig') setScheme(e.detail.data?.scheme === 'space_gray' ? 'dark' : 'light'); });
  }, []);

  const pick = (a: number) => {
    const newAns = [...ans, a];
    setAns(newAns);
    if (q < QUESTIONS.length - 1) { setQ(q + 1); }
    else {
      const isM = newAns[0] === 0;
      const pool = isM ? NAMES_M : NAMES_F;
      const name = pool.reduce((best, n) => score(n, newAns) > score(best, newAns) ? n : best);
      setResName(name);
      setView('result');
    }
  };

  const share = async () => {
    try { await bridge.send('VKWebAppShowWallPostBox', { message: `🧠 Матрица угадала: ${resName}! Проверь меня на друзьях! ugadaju.dragons-byte.ru` }); } catch {}
  };

  return (
    <ConfigProvider colorScheme={scheme}>
      <AppRoot>
        <SplitLayout>
          <SplitCol>
            <View activePanel={view}>
              <Panel id="home">
                <PanelHeader>Угадаю тебя</PanelHeader>
                <Div style={{ textAlign: 'center', padding: '60px 20px' }}>
                  <Text style={{ fontSize: '72px', display: 'block', marginBottom: '20px' }}>🧠</Text>
                  <Text style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '8px' }}>Угадаю тебя</Text>
                  <Text style={{ color: '#888', marginBottom: '32px' }}>Подумай о человеке и отвечай на вопросы</Text>
                  <Button size="l" onClick={() => { setQ(0); setAns([]); setView('q'); }}>Начать</Button>
                </Div>
              </Panel>
              <Panel id="q">
                <PanelHeader>Вопрос {q + 1}/{QUESTIONS.length}</PanelHeader>
                <Div style={{ padding: '20px' }}>
                  <Text style={{ fontSize: '18px', textAlign: 'center', marginBottom: '24px', display: 'block' }}>{QUESTIONS[q].q}</Text>
                  {QUESTIONS[q].opts.map((o, i) => (
                    <Card key={i} style={{ padding: '16px', marginBottom: '10px', cursor: 'pointer' }} onClick={() => pick(i)}>
                      <Text style={{ textAlign: 'center' }}>{o}</Text>
                    </Card>
                  ))}
                </Div>
              </Panel>
              <Panel id="result">
                <PanelHeader>Результат</PanelHeader>
                <Div style={{ textAlign: 'center', padding: '40px 20px' }}>
                  <Text style={{ fontSize: '48px', display: 'block', marginBottom: '16px' }}>🧠</Text>
                  <Text style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px', color: '#5181B8' }}>{resName}</Text>
                  <Text style={{ color: '#888', marginBottom: '24px' }}>Это тот, о ком ты думал?</Text>
                  <Button size="l" onClick={share} style={{ marginBottom: '12px' }}>Поделиться</Button>
                  <br /><Button onClick={() => setView('home')}>Ещё раз</Button>
                </Div>
              </Panel>
            </View>
          </SplitCol>
        </SplitLayout>
      </AppRoot>
    </ConfigProvider>
  );
}
export default App;
