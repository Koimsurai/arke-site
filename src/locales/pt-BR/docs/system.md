# O que o Arke altera no seu PC

Muita gente tem medo de que um novo gerenciador de arquivos bagunce o sistema, então aqui está tudo em que o Arke mexe. Ele não faz nada por causa de um recurso que você não ativou.

## Onde ficam os arquivos

Configurações, favoritos, espaços de trabalho e etiquetas ficam em `%APPDATA%\Arke`. O índice de pesquisa, o log e as atualizações baixadas são maiores e não precisam de backup, então ficam separados em `%LOCALAPPDATA%\Arke`.

Se você colocar etiquetas em um arquivo, elas também são gravadas no próprio arquivo, ao lado do conteúdo, em um lugar que os programas normalmente não mostram. Assim, elas continuam lá quando outro programa move o arquivo. O conteúdo e a data de modificação não mudam.

As senhas de SFTP, WebDAV e FTP nunca são gravadas em um arquivo. Elas só são salvas se você marcar “Lembrar”, e aí vão para o Gerenciador de Credenciais do próprio Windows.

## Quais recursos alteram o Windows

| Recurso | O que muda |
| --- | --- |
| Iniciar quando eu entrar no Windows | Um atalho na pasta Inicializar |
| Mostrar o Arke no menu Iniciar | Um atalho no menu Iniciar |
| O instalador | Uma entrada em Configurações › Aplicativos do Windows. Só precisa de permissão de administrador para instalar para todos os usuários |
| Atualizações em tempo real (serviço em segundo plano) | Um serviço chamado `ArkeIndex`. Ele lê os nomes dos arquivos e o diário de alterações, nunca o que há nos seus arquivos |
| Abrir pastas no Arke | Como as pastas são abertas na sua conta. Antes, é feito um backup dos valores antigos |

O último também pede permissão de administrador mais uma vez, para que programas que já rodam com permissões mais altas, como o Gerenciador de Tarefas, também possam abrir pastas no Arke. Se você escolher Não, todo o resto funciona, e só esses poucos programas continuam usando o Explorador de Arquivos.

Se quiser ver cada chave do registro, há uma [lista completa](https://github.com/Koimsurai/Arke/blob/main/docs/system-changes.md) (em inglês).

## Quando ele acessa a internet

Só para procurar atualizações e baixá-las. As duas coisas são feitas no GitHub, e você pode desativá-las. Fora isso, o Arke só se conecta quando você mesmo abre um compartilhamento de rede, SFTP, WebDAV ou FTP.

Não há telemetria, então não sei como você usa o Arke. Quando algo quebra, preciso mesmo que você me conte.

Já este site conta as visitas, sem cookies, e me avisa quando uma página dá erro. As duas coisas ficam no meu próprio servidor.

## Deixar tudo como estava

Se não quiser mais o Arke, ele pode desfazer tudo isso. Só as etiquetas que você colocou nos seus arquivos continuam neles. [Atualizar e remover](/docs/update#Remover-o-Arke) mostra como.
