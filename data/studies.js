// Documentação audiovisual — estudos de caso em vídeo.
// ---------------------------------------------------------------------------
// As duas gravações em que João explica e demonstra seu processo de produção
// assistida por IA ainda estão em edição. Nada foi inventado aqui: enquanto a
// lista estiver vazia, a seção mostra apenas o estado "em preparação".
//
// Para publicar uma gravação, acrescente um objeto no fim da lista:
//   id           identificador único (âncora)
//   title        título da gravação
//   description  um ou mais parágrafos
//   date         data ou período (ex.: "2026-02") — somente se confirmada
//   duration     duração (ex.: "12 min") — somente se medida
//   cover        imagem de capa (assets/images/...)
//   coverAlt     texto alternativo da capa
//   video        arquivo MP4 local (assets/media/...) — toca sob demanda
//   tools        ferramentas demonstradas
//   chapters     pares [tempo, rótulo] (ex.: ["00:00", "Abertura"])
//   links        [{ label, href }] (ex.: vídeo completo no YouTube)
//   projectId    âncora de um projeto relacionado (ex.: "projeto-45")
//
// Campos vazios não geram elementos. Não crie players quebrados.
window.PORTFOLIO_STUDIES = [];
