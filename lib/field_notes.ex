defmodule FieldNotes do
  require EEx
  @root Path.expand("..", __DIR__)
  @templates Path.join(@root, "templates")
  EEx.function_from_file(:defp, :layout, Path.join(@templates, "layout.html.eex"), [
    :title,
    :description,
    :body,
    :prefix,
    :canonical_url
  ])

  EEx.function_from_file(:defp, :home, Path.join(@templates, "home.html.eex"), [
    :groups,
    :notebook_groups
  ])

  EEx.function_from_file(:defp, :chapter, Path.join(@templates, "chapter.html.eex"), [
    :item,
    :index,
    :chapters,
    :part_number,
    :part_name
  ])

  EEx.function_from_file(:defp, :contents, Path.join(@templates, "contents.html.eex"), [
    :chapters,
    :groups
  ])

  EEx.function_from_file(:defp, :book, Path.join(@templates, "book.html.eex"), [:chapters])

  defp chapter_part(%{"part" => "pytorch"}), do: "pytorch"
  defp chapter_part(_chapter), do: "foundations"

  defp parts(chapters) do
    grouped =
      chapters
      |> Enum.with_index(1)
      |> Enum.group_by(fn {chapter, _position} -> chapter_part(chapter) end)

    for {id, name, summary} <- [
          {"foundations", "Foundations",
           "Explore the AI engineering stack, tokenization, retrieval, and evaluation."},
          {"pytorch", "PyTorch", nil}
        ],
        group = Map.get(grouped, id, []),
        group != [] do
      {id, name, summary, group}
    end
  end

  def build! do
    {rendered, status} = System.cmd("node", ["scripts/render-mdx.mjs"], cd: @root)

    if status != 0,
      do: raise("MDX compilation failed. Install the locked dependencies with npm ci.")

    chapters = JSON.decode!(rendered)
    groups = parts(chapters)
    workshop = Path.join(@root, "content/workshop")

    notebook_groups =
      for {id, heading, entries} <- [
            {"tokenization-and-retrieval-labs", "Tokenization and retrieval",
             [
               {"tokenizer.ipynb", "Tokenizer & DataLoader Lab",
                "Build a byte-pair tokenizer and turn token IDs into sliding-window training batches."},
               {"vector-database.ipynb", "Vector Database & Retrieval Lab",
                "Build a small vector index with metadata filters and compare dense and hybrid retrieval."}
             ]},
            {"pytorch-labs", "PyTorch labs",
             [
               {"pytorch-tensors-and-gradients.ipynb", "PyTorch Tensors & Gradients Lab",
                "Inspect tensor shapes and shared memory, fix a broadcasting error, and check a gradient by hand."},
               {"pytorch-training-loop.ipynb", "PyTorch Training Loop Lab",
                "Train a small CPU model, count batches and optimizer updates, and evaluate a saved checkpoint."}
             ]}
          ] do
        notebooks =
          for {filename, title, description} <- entries do
            {filename, title, description, File.read!(Path.join(workshop, filename))}
          end

        {id, heading, notebooks}
      end

    base_url = System.get_env("BASE_URL", "")
    output = Path.join(@root, "dist")
    File.mkdir_p!(Path.join(output, "chapters"))
    File.cp_r!(Path.join(@root, "public"), output)
    downloads = Path.join(output, "downloads")
    File.mkdir_p!(downloads)
    File.cp_r!(Path.join(@root, "content/chapters"), Path.join(downloads, "chapters"))
    File.cp_r!(workshop, Path.join(downloads, "workshop"))

    sources = for item <- chapters, do: "content/chapters/" <> item["filename"]

    shared = [
      "content/components.mjs",
      "public/labs.js",
      "public/site.css",
      "scripts/render-mdx.mjs",
      "package.json",
      "package-lock.json",
      "README.md"
    ]

    entries =
      Enum.map(sources ++ shared, fn name ->
        {String.to_charlist(name), File.read!(Path.join(@root, name))}
      end)

    {:ok, _} =
      :zip.create(String.to_charlist(Path.join(downloads, "ai-in-depth-mdx.zip")), entries)

    File.write!(
      Path.join(output, "index.html"),
      layout(
        "AI in Depth",
        "An illustrated field guide to modern AI systems.",
        home(groups, notebook_groups),
        "",
        canonical_url(base_url, "")
      )
    )

    File.write!(
      Path.join([output, "chapters", "index.html"]),
      layout(
        "Table of contents · AI in Depth",
        "Browse every chapter by subject or preview.",
        contents(chapters, groups),
        "../",
        canonical_url(base_url, "chapters/")
      )
    )

    for {{_id, part_name, _summary, group}, part_number} <- Enum.with_index(groups, 1),
        {item, position} <- group do
      destination = Path.join([output, "chapters", item["slug"] <> ".html"])

      File.write!(
        destination,
        layout(
          item["title"] <> " · AI in Depth",
          item["question"],
          chapter(item, position - 1, chapters, part_number, part_name),
          "../",
          canonical_url(base_url, "chapters/" <> item["slug"] <> ".html")
        )
      )
    end

    print_source = Path.join([output, "chapters", "print-book.html"])
    File.write!(print_source, book(chapters))

    {pdf_output, pdf_status} =
      System.cmd(
        "node",
        [
          "scripts/generate-pdf.mjs",
          "dist/chapters/print-book.html",
          "dist/downloads/ai-in-depth.pdf"
        ],
        cd: @root,
        stderr_to_stdout: true
      )

    if pdf_status != 0, do: raise("PDF generation failed:\n" <> pdf_output)

    File.rm!(print_source)

    output
  end

  defp canonical_url("", _path), do: ""

  defp canonical_url(base_url, path),
    do: String.trim_trailing(base_url, "/") <> "/" <> path

  defp number(index), do: index |> Integer.to_string() |> String.pad_leading(2, "0")

  defp escape(text),
    do:
      text
      |> String.replace("&", "&amp;")
      |> String.replace("<", "&lt;")
      |> String.replace(">", "&gt;")
      |> String.replace("\"", "&quot;")
end
