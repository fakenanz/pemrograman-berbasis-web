from peewee import *
from flask import Flask, render_template, request, url_for, redirect

app = Flask(__name__)

global appType 
appType = 'Monolith'

database = SqliteDatabase('carsweb.db')

class BaseModel(Model):
     class Meta:
        database = database

class TBCars(BaseModel):
    carname = TextField()
    carbrand = TextField()
    carmodel = TextField()
    carprice = TextField()

def create_tables():
    with database:
        database.create_tables([TBCars])

@app.route('/')
def indeks():
    return render_template('index.html', appType=appType)

@app.route('/createcar')
def createcar():
    return render_template('createcar.html', appType=appType)

@app.route('/createcarsave',methods=['GET','POST'])
def createcarsave():
    fName = request.form['carName']
    fBrand = request.form['carBrand']
    fModel = request.form['carModel']
    fPrice = request.form['carPrice']

    viewData = {
        "name" : fName,
        "brand" : fBrand,
        "model" : fModel,
        "price" : fPrice 
    }

    #simpan di DB
    car_simpan = TBCars.create(
        carname = fName,
        carbrand = fBrand,
        carmodel = fModel,
        carprice = fPrice
        )
    return redirect(url_for('readcar'))

@app.route('/readcar')
def readcar():
    rows = TBCars.select()
    return render_template('readcar.html', rows=rows, appType=appType)


@app.route('/updatecar')
def updatecar():
    cars = TBCars.select()
    car_name = request.args.get('carName', '')
    selected = None

    if car_name:
        selected = TBCars.get_or_none(
            TBCars.carname == car_name
        )

    return render_template(
        'updatecar.html',
        cars=cars,
        selected=selected,
        appType=appType
    )


@app.route('/updatecarsave', methods=['POST'])
def updatecarsave():
    old_name = request.form['oldCarName']
    new_name = request.form['carName']
    new_brand = request.form['carBrand']
    new_model = request.form['carModel']
    new_price = request.form['carPrice']

    query = TBCars.update(
        carname=new_name,
        carbrand=new_brand,
        carmodel=new_model,
        carprice=new_price
    ).where(TBCars.carname == old_name)

    query.execute()

    return redirect(url_for('readcar'))

@app.route('/deletecar')
def deletecar():
    return render_template('deletecar.html', appType=appType)

@app.route('/deletecarsave', methods=['GET','POST'])
def deletecarsave():
    fName = request.form['carName']
    car_delete = TBCars.delete().where(TBCars.carname==fName)
    car_delete.execute()
    return redirect(url_for('readcar'))


@app.route('/searchcar', methods=['GET'])
def searchcar():
    keyword = request.args.get('keyword', '').strip()
    rows = []

    if keyword:
        rows = TBCars.select().where(
            (TBCars.carname.contains(keyword)) |
            (TBCars.carbrand.contains(keyword))
        )

    return render_template(
        'searchcar.html',
        rows=rows,
        keyword=keyword,
        appType=appType
    )

@app.route('/help')
def help():
    return "ini halaman Helps"


if __name__ == '__main__':
    create_tables()
    app.run(
        port =5010,
        host='0.0.0.0',
        debug = True
        )