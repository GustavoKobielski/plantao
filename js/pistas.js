// O que aparece para a pessoa: primeiro só uma sensação, depois uma dica. A resposta direta fica para quem travou de verdade.
// chave: começo do objetivo interno. [sensação, dica]
export const PISTAS = [
  ['Bata o ponto', ['Bata o ponto no corredor.', 'O relógio fica na parede da esquerda, no meio do caminho.']], ['Volte para a portaria', ['Pronto. É só voltar.', '']],
  ['Atenda o telefone', ['Um telefone, a esta hora?', 'O som vem do balcão.']],
  ['Escute', ['', '']],
  ['Fique quieto', ['Não respire.', '']], ['Pode sair', ['Está silencioso demais lá fora.', 'Você não pode morar aqui.']],
  ['Escolha', ['Acabou. O que você faz com isso?', 'O telefone, o fio na parede, ou ela.']],
  ['Algo mudou?', ['Está igual?', 'Mudou, volte. Igual, siga.']], ['Decore este corredor', ['Você já passou por aqui.', 'Olhe tudo antes de ir até o fim.']],
  ['CORRA!', ['CORRE', 'Ele não dobra as costas.']], ['Ele está vindo', ['Chaves.', 'Ele olha dentro dos armários. Ele não se abaixa.']],
  ['Apague a lanterna', ['Tem outra respiração aqui.', 'Ele não enxerga. Sente a luz e ouve os seus passos.']],
  ['Encare a enfermeira', ['Ela está parada. Por quê?', 'Ela só anda quando ninguém olha.']],
  ['Vá até', ['', '']],
  ['Volte à recepção', ['São os cinco.', 'A caixa de força fica onde você começou.']],
  ['Puxe a alavanca', ['Agora.', 'Puxe com força.']], ['Leve a alavanca', ['Dá para religar.', 'Volte para a caixa de força.']], ['Pegue a alavanca', ['Está ali.', '']],
  ['Abra as gavetas', ['Alguém guardou no lugar que ninguém abre.', 'São gavetas. Puxe.']], ['Vá ao necrotério', ['A caixa está sem a alavanca.', 'Uma porta que estava trancada acabou de abrir, no fundo.']],
  ['Entre no elevador', ['Entra. Entra. Entra.', 'O botão está aceso.']], ['Espere o elevador', ['Ela está vindo pelo corredor.', 'Ande de costas. Não tire os olhos dela.']], ['Vá para o elevador', ['A luz voltou. E se for pior?', 'A saída fica atrás de você.']],
  ['Abra o cofre', ['Três números, três rodas.', 'Os que brilharam no escuro, de cima para baixo.']], ['Descubra o código', ['Alguma coisa foi trancada nesta sala.', 'O quadro de letras usa duas tintas. Uma não gosta de claridade.']],
  ['Pegue a chave', ['Uma chave no lugar de um paciente.', '']], ['Puxe os lençóis', ['Nem todos estão dormindo.', 'Está embaixo de um dos lençóis.']],
  ['Tire o fusível', ['O paciente engoliu alguma coisa.', 'Você vai ter que pôr a mão.']], ['Pegue o fusível na pia', ['Tem algo no fundo da água.', 'Enfie a mão. O espelho vai ficar na sua frente.']],
  ['Desenrole', ['Parou de chorar.', 'Olhe o que ficou no berço.']], ['Embale', ['Ele só quer companhia.', 'Balance devagar, até parar.']], ['Chegue perto', ['Tem alguém no berço?', '']], ['Pegue o fus', ['É seu.', '']],
  ['Descubra a ordem', ['Três canos, três vozes.', 'Alguém anotou a ordem na caldeira.']], ['Abra as válvulas', ['Uma sangra, uma chora, uma respira.', 'Cada válvula tem uma placa.']],
  ['Ache os 3', ['Ninguém arquiva em pasta vermelha à toa.', 'Olhe nas estantes e na mesa.']], ['Reviste', ['O avental dele ainda está pingando.', 'Olhe os bolsos.']],
  ['Pegue o olho', ['Ele está olhando para você.', 'O vidro que brilha.']], ['Religue', ['O escuro voltou.', 'O gerador fica com os canos.']], ['Saia!', ['Vai.', '']], ['Leve o olho', ['A porta quer ver quem é.', 'Encoste o olho e não solte.']],
];
const SALA = {
  'Exame de vista': ['', 'Tem um barulho vindo da primeira porta da direita.'], Enfermaria: ['', 'A porta dos leitos está travada por dentro. Na recepção, caiu uma tábua. Tem chuva ali.'], Cirurgia: ['', 'Alguma coisa apita atrás da segunda porta da direita.'], 'Sanitário': ['', 'Água correndo, na segunda porta da esquerda.'], 'Ala infantil': ['', 'Tem uma criança chorando no fundo.'],
  'Casa de máquinas': ['O prédio daqui de baixo está sem ar.', 'O calor vem da esquerda de quem saiu do elevador.'], Arquivo: ['Tudo que aconteceu aqui foi anotado.', 'Cheiro de papel molhado, na primeira porta da direita.'], Lavanderia: ['O crachá dele sumiu com a roupa suja.', 'Tem lençol pingando na segunda porta da direita.'], 'Sala do Dr. Olavo': ['Agora você tem o crachá.', 'O nome dele está na porta.'],
};
const FALTAM = ['Cinco fusíveis. Alguém levou para passear.', 'Faltam quatro.', 'Faltam três. O corredor parece mais comprido.', 'Faltam dois. Eles já sabem que você está aqui.', 'Falta um.'];
export function pista(alvo, n, lv, passo) {
  if (lv >= 2) return [alvo, passo]; if (alvo.startsWith('Vá até: ')) { const s = SALA[alvo.slice(8)] || ['', '']; const re = alvo.endsWith('máquinas') && /gerador/i.test(passo); return [re ? 'O escuro voltou.' : s[0] || FALTAM[n] || '', lv ? re ? 'O gerador fica com os canos.' : s[1] : '']; }
  const p = PISTAS.find(q => alvo.startsWith(q[0])); return p ? [p[1][0], lv ? p[1][1] : ''] : [alvo, lv ? passo : ''];
}
