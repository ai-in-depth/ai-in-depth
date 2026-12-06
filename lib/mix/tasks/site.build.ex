defmodule Mix.Tasks.Site.Build do
  use Mix.Task
  @shortdoc "Build the website in dist/"
  def run([]) do
    Mix.Task.run("compile")
    Mix.shell().info("Built " <> FieldNotes.build!())
  end
end
