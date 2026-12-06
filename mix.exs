defmodule FieldNotes.MixProject do
  use Mix.Project
  def project, do: [app: :field_notes, version: "1.0.0", elixir: "~> 1.18", deps: []]
  def application, do: [extra_applications: [:eex, :inets]]
end
