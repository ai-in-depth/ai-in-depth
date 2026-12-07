defmodule Mix.Tasks.Site.Serve do
  use Mix.Task
  @shortdoc "Build and serve the site on localhost"
  def run([]) do
    Mix.Task.run("app.start")
    root = FieldNotes.build!() |> String.to_charlist()
    port = System.get_env("PORT", "4000") |> String.to_integer()

    {:ok, _server} =
      :inets.start(:httpd,
        bind_address: {127, 0, 0, 1},
        port: port,
        server_name: ~c"Field Notes",
        server_root: root,
        document_root: root,
        directory_index: [~c"index.html"],
        modules: [:mod_alias, :mod_get, :mod_head],
        mime_types: [
          {~c"html", ~c"text/html"},
          {~c"svg", ~c"image/svg+xml"},
          {~c"js", ~c"text/javascript"},
          {~c"css", ~c"text/css"},
          {~c"pdf", ~c"application/pdf"}
        ]
      )

    Mix.shell().info("Serving http://127.0.0.1:#{port}")
    Process.sleep(:infinity)
  end
end
