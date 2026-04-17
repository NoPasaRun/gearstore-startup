import Input from "@/components/simple/input/base";
import {EMAIL_VALIDATOR, ICONS} from "@/constants";

export default function DropPass() {
    return (
        <div className="text-center flex-grow-1">
            <h1 className="text-center font-[500] text-[2rem] mb-[25px]">Смена пароля</h1>
            <span className="mb-[20px]">Мы отправим ссылку для смены пароля<br />на ваш email.</span>
            <form className="flex flex-col w-[350px] mx-auto gap-[30px]">
                <Input
                    regex={[{
                        pattern: EMAIL_VALIDATOR,
                        error: "Введите корректную почту",
                    }]}
                    name={"email"}
                    autoComplete={"email"}
                    placeholder={"Ввести email"}
                    iconBefore={<ICONS.email />}
                />
                <button className="btn-primary btn-secondary mx-auto">
                    Подтвердить email
                </button>
            </form>
        </div>
    )
}