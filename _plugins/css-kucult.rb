# Site yayınlanırken _site/css/style.css dosyasındaki açıklamaları ve gereksiz boşlukları atar.
# Kaynak dosya (css/style.css) olduğu gibi kalır; yalnızca ziyaretçiye giden kopya küçülür.
Jekyll::Hooks.register :site, :post_write do |site|
  dosya = File.join(site.dest, "css", "style.css")
  next unless File.exist?(dosya)
  css = File.read(dosya, encoding: "UTF-8")
  # Tırnaklı yazılara ve url(...) içine dokunulmaz
  css = css.gsub(%r{"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\([^"')]*\)|/\*.*?\*/|\s*([{};,])\s*|\s+}m) do |p|
    if p.start_with?("/*") then ""
    elsif $1 then $1
    elsif p.strip.empty? then " "
    else p
    end
  end
  File.write(dosya, css.gsub(/;}/, "}").strip)
end
