const Footer = () => {
  return (
    <footer className='mx-auto bg-(--accent-color) py-10'>
        <div className="mx-auto flex w-full max-w-360 flex-col items-center caret-transparent text-(--primary-color)">
            <h2 className="text-b">Minidemo siivousvuorojen toiminnanohjaukseen</h2> <br/>
            <p>GitHub: <a href="https://github.com/mehiis/kotova-preliminary-assignment" target="_blank" rel="noopener noreferrer"> https://github.com/mehiis/kotova-preliminary-assignment</a></p>
            <p>All media copyrights to Kotova Oy - <a href="https://Kotova.fi/" target="_blank" rel="noopener noreferrer"> https://Kotova.fi/</a> </p>
            <p className="mt-3 text-sm text-red-600">Tämä ei ole virallinen Kotova portaali!</p>
        </div>
    </footer>
  )
}

export default Footer