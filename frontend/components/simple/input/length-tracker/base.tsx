const LengthTracker = ({value, isError, minLength}: {value: string, isError: boolean, minLength: number}) => {
    return (
        <div className={`text-[1rem]/[1rem] h-fit ${value.length >= minLength ? (isError ? 'text-orange' : 'text-green') : 'text-red'}`}>
            <span>{value.length}</span>/<span>{minLength}</span>
        </div>
    )
}
export default LengthTracker;