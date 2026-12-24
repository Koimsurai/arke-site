# O que o Arke não vai fazer

Eu digo não com frequência. Muita gente gosta do Arke porque ele é simples, então recuso o que o deixaria mais pesado ou mais lento. Aqui está o que mais me pedem e por que decidi assim.

## Plugins

Um plugin roda dentro do Arke, então, quando ele falha, parece que foi o Arke que falhou. E, com a interface aberta a todos, eu teria que tomar cuidado para não quebrar os plugins dos outros a cada mudança na arquitetura. É demais para uma pessoa só.

Se o que você quer é que outros programas trabalhem com o Arke, isso já é possível por fora: eles podem ler a pasta atual e os arquivos selecionados, ou pesquisar no computador inteiro. O [guia de integração](https://github.com/Koimsurai/Arke/blob/main/docs/integration.md) (em inglês) mostra como.

## Trocar as janelas Abrir e Salvar dos outros programas

O Windows não tem um jeito adequado de fazer isso. Uma parte do Arke teria que entrar em cada programa, o que também parece suspeito para os antivírus. Se um dia eu fizer, será uma opção desativada por padrão. Os detalhes estão [nesta discussão](https://github.com/Koimsurai/Arke/discussions/1288).

## Rodar como administrador

Um gerenciador de arquivos fica aberto o dia todo, e é perigoso demais deixá-lo com as permissões mais altas esse tempo inteiro. Quando algo precisa delas, como uma mudança em Program Files, o Arke pede só para aquela ação.

## Usar o menu de contexto do próprio Windows

O menu do Windows espera até que todos os programas respondam, então, quanto mais coisas você tem instaladas, mais lento ele fica. É exatamente isso que quero evitar.

Os itens dos outros programas continuam disponíveis no Arke, em “Mostrar mais opções”. Segure `Shift` ao clicar com o botão direito para listar todos de uma vez, ou deixe isso sempre ativado em Configurações › Menu de contexto. Se você só usa alguns, é mais prático fixá-los no primeiro nível.

## Tratamento especial para um programa

Se eu abrisse uma exceção para um programa, o Arke quebraria sempre que esse programa mudasse. Por isso, todos usam a mesma interface.

## Um navegador embutido

O motor de um navegador é maior do que o Arke inteiro, consome muita memória e precisa de correções de segurança o tempo todo.

## Uma opção para cada coisa

Cada nova opção é mais uma coisa para todo mundo entender. Só adiciono uma quando os hábitos das pessoas são mesmo diferentes e não encontro um jeito que sirva para a maioria.

## Pull requests, por enquanto

Ainda quero mudar muita coisa na arquitetura e no design, então por ora não aceito nenhum. Isso deve mudar lá pela versão 1.0. Até lá, o que mais ajuda é uma [issue](https://github.com/Koimsurai/Arke/issues) contando onde você empacou. Para mim, isso é mais útil do que uma solução pronta.
